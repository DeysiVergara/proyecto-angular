import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EquipoService } from '../../services/equipo.service';
import { EquipoApi, EquipoCreateDto, EquipoTabla } from '../../shared/models/equipo.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-registro-equipo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './registro-equipo.html',
  styleUrls: ['./registro-equipo.css'],
})
export class RegistroEquipoComponent implements OnChanges {
  private equipoService = inject(EquipoService);

  @Input() titulo: string = 'Registro de Equipo';
  @Input() tipo: string = ''; // CPU, Laptop, Estabilizador, etc.
  @Input() imagenUrl: string = '';
  @Output() cerrar = new EventEmitter<void>();

  form: FormGroup;

  // tabla
  equipos: EquipoTabla[] = [];
  filtrados: EquipoTabla[] = [];
  editando: EquipoTabla | null = null;
  termino = '';

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      // 🟩 COMUNES
      codigo: [{ value: '', disabled: true }, Validators.required],
      marca: ['', Validators.required],
      modelo: ['', Validators.required],
      estado: ['Operativo', Validators.required],
      fechaRegistro: ['', Validators.required],

      // 🟦 LAPTOP + CPU
      procesador: [''],
      ram: [''],
      disco: [''],
      situacion: [''],

      // 🟧 FECHA MANTENIMIENTO
      fechaMantenimiento: [''],

      // 🟥 CPU
      placa: [''],
      fuentePoder: [''],

      // 🟨 MONITOR
      tamanoPantalla: [''],
      resolucionMaxima: [''],

      // 🟪 CABLE
      cp: [''],
      vga: [''],

      // 🟩 ESTABILIZADOR
      cantidadSalida: [''],
      voltajeNominal: [''],
    });
  }

  // =========================
  // Mappers / Utils
  // =========================

  private aFilaTabla(e: EquipoApi): EquipoTabla {
    return {
      id: e.id,
      tipo: e.tipo,
      codigo: e.codigo,
      nombre: e.nombre ?? e.codigo,
      marca: e.marca ?? e.modelo ?? '',
      estado: e.estado ?? 'Operativo',
    };
  }

  // Para inputs type="date" -> siempre "YYYY-MM-DD"
  private toDateInputValue(v: any): string {
    if (!v) return '';
    if (typeof v === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; // ya está ok
      if (v.includes('T')) return v.slice(0, 10); // ISO
    }
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  }

  // =========================
  // Helpers de tipo (para HTML)
  // =========================

  get tipoLower(): string {
    return (this.tipo || '').toLowerCase();
  }
  get esLaptop() {
    return this.tipoLower === 'laptop';
  }
  get esCpu() {
    return this.tipoLower === 'cpu';
  }
  get esImpresora() {
    return this.tipoLower === 'impresora' || this.tipoLower === 'impresoras';
  }
  get esMonitor() {
    return this.tipoLower === 'monitor' || this.tipoLower === 'monitores';
  }
  get esCable() {
    return this.tipoLower === 'cable' || this.tipoLower === 'cables';
  }
  get esEstabilizador() {
    return this.tipoLower === 'estabilizador' || this.tipoLower === 'estabilizadores';
  }

  // =========================
  // Ciclo de vida
  // =========================

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tipo'] && this.tipo) {
      this.editando = null;
      this.resetFormDespuesDeGuardar();

      this.cargarEquiposPorTipo();
      this.cargarSiguienteCodigo();
    }
  }

  // =========================
  // Cargar datos
  // =========================

  private cargarEquiposPorTipo() {
    this.equipoService.getEquiposPorTipo(this.tipo).subscribe({
      next: (data) => {
        this.equipos = data.map((e) => this.aFilaTabla(e));
        this.actualizarFiltrados();
      },
      error: (err) => console.error(err),
    });
  }

  private cargarSiguienteCodigo() {
    this.equipoService.getSiguienteCodigo(this.tipo).subscribe({
      next: (r) => this.form.patchValue({ codigo: r.codigo }),
      error: (err) => console.error(err),
    });
  }

  aplicarFiltros() {
    const t = (this.termino || '').trim().toLowerCase();

    if (!t) {
      this.filtrados = [...this.equipos];
      return;
    }

    this.filtrados = this.equipos.filter(
      (e) =>
        (e.codigo ?? '').toLowerCase().includes(t) ||
        (e.nombre ?? '').toLowerCase().includes(t) ||
        (e.marca ?? '').toLowerCase().includes(t) ||
        String(e.id ?? '').includes(t) ||
        (e.tipo ?? '').toLowerCase().includes(t)
    );
  }

  descargarCSV() {
    const rows = this.filtrados.length ? this.filtrados : this.equipos;

    const headers = ['ID', 'Tipo', 'Codigo', 'Nombre', 'Marca', 'Estado'];

    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.id,
          this.csvEsc(r.tipo),
          this.csvEsc(r.codigo),
          this.csvEsc(r.nombre),
          this.csvEsc(r.marca ?? ''),
          this.csvEsc(r.estado ?? ''),
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;

    const tipo = (this.tipo || 'equipos').toLowerCase().replace(/\s+/g, '-');
    a.download = `reporte-${tipo}.csv`;

    a.click();
    URL.revokeObjectURL(url);
  }

  private csvEsc(v: any): string {
    const s = String(v ?? '');
    // si tiene comas, comillas o saltos, se envuelve en comillas y se escapan comillas
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  // =========================
  // Guardar (crear / actualizar)
  // =========================

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: EquipoCreateDto = {
      tipo: this.tipo,
      marca: v.marca || '',
      modelo: v.modelo || '',
      estado: v.estado || v.situacion || 'Operativo',
      fechaRegistro: v.fechaRegistro || null,
      fechaMantenimiento: v.fechaMantenimiento || null,
      procesador: v.procesador || null,
      ram: v.ram || null,
      disco: v.disco || null,
      situacion: v.situacion || null,
      placa: v.placa || null,
      fuentePoder: v.fuentePoder || null,
      tamanoPantalla: v.tamanoPantalla || null,
      resolucionMaxima: v.resolucionMaxima || null,
      cp: v.cp || null,
      vga: v.vga || null,
      cantidadSalida: v.cantidadSalida || null,
      voltajeNominal: v.voltajeNominal || null,
    };

    // CREAR
    if (!this.editando) {
      this.equipoService.crearEquipo(dto).subscribe({
        next: () => {
          this.resetFormDespuesDeGuardar();
          this.cargarEquiposPorTipo();
          this.cargarSiguienteCodigo();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // EDITAR
    this.equipoService.actualizarEquipo(this.editando.id, dto).subscribe({
      next: () => {
        this.editando = null;
        this.resetFormDespuesDeGuardar();
        this.cargarEquiposPorTipo();
        this.cargarSiguienteCodigo();
      },
      error: (err) => console.error(err),
    });
  }

  cancelarEdicion() {
    this.editando = null;
    this.resetFormDespuesDeGuardar();
    this.cargarSiguienteCodigo();
  }

  private resetFormDespuesDeGuardar() {
    this.form.reset({
      codigo: '',
      marca: '',
      modelo: '',
      estado: 'Operativo',
      fechaRegistro: '',
      fechaMantenimiento: '',
      procesador: '',
      ram: '',
      disco: '',
      situacion: '',
      placa: '',
      fuentePoder: '',
      tamanoPantalla: '',
      resolucionMaxima: '',
      cp: '',
      vga: '',
      cantidadSalida: '',
      voltajeNominal: '',
    });
  }

  // =========================
  // Editar / Eliminar desde tabla
  // =========================

  editarEquipo(reg: EquipoTabla) {
    this.equipoService.getEquipo(reg.id).subscribe({
      next: (e: EquipoApi) => {
        this.editando = this.aFilaTabla(e);

        this.form.patchValue({
          codigo: e.codigo,
          marca: e.marca ?? '',
          modelo: e.modelo ?? '',
          estado: e.estado ?? 'Operativo',

          fechaRegistro: this.toDateInputValue(e.fechaRegistro),
          fechaMantenimiento: this.toDateInputValue(e.fechaMantenimiento),

          procesador: e.procesador ?? '',
          ram: e.ram ?? '',
          disco: e.disco ?? '',
          situacion: e.situacion ?? '',
          placa: e.placa ?? '',
          fuentePoder: e.fuentePoder ?? '',
          tamanoPantalla: e.tamanoPantalla ?? '',
          resolucionMaxima: e.resolucionMaxima ?? '',
          cp: e.cp ?? '',
          vga: e.vga ?? '',
          cantidadSalida: e.cantidadSalida ?? '',
          voltajeNominal: e.voltajeNominal ?? '',
        });
      },
      error: (err) => console.error(err),
    });
  }

  eliminarEquipo(reg: EquipoTabla) {
    this.equipoService.eliminarEquipo(reg.id).subscribe({
      next: () => {
        if (this.editando?.id === reg.id) this.editando = null;
        this.cargarEquiposPorTipo();
        this.cargarSiguienteCodigo();
      },
      error: (err) => console.error(err),
    });
  }

  // =========================
  // Tabla / Filtro
  // =========================

  actualizarFiltrados() {
    this.aplicarFiltros();
  }

  // =========================
  // Volver
  // =========================

  cancelar() {
    this.cerrar.emit();
  }
}
