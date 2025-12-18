import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ComponentesRoboticaService,
  ComponenteRoboticaApi,
  ComponenteRoboticaCreateDto,
  KitOption,
  EstadoComponente,
} from '../../services/componentes-robotica.service';

@Component({
  selector: 'app-componentes-robotica',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './componentes-partes.html',
  styleUrls: ['./componentes-partes.css'],
})
export class ComponentesPartes implements OnInit {
  private api = inject(ComponentesRoboticaService);
  private fb = inject(FormBuilder);

  kits: KitOption[] = [];

  componentes: ComponenteRoboticaApi[] = [];
  filtrados: ComponenteRoboticaApi[] = [];

  editando: ComponenteRoboticaApi | null = null;

  termino = '';
  loading = false;
  error: string | null = null;

  estados: EstadoComponente[] = ['Operativa', 'Incompleto', 'Incompleta'];

  form = this.fb.group({
    kitId: [null as number | null, Validators.required],
    nombreComponente: ['', [Validators.required, Validators.minLength(2)]],
    cantidad: [1, [Validators.required, Validators.min(1)]],
    estado: ['Operativa' as EstadoComponente, Validators.required],
    ubicacion: [''],
    observaciones: [''],
  });

  ngOnInit(): void {
    this.cargarKits();
    this.cargarComponentes();
  }

  cargarKits() {
    this.api.kitsOptions().subscribe({
      next: (data) => (this.kits = data),
      error: (err) => console.error(err),
    });
  }

  cargarComponentes() {
    this.loading = true;
    this.api.listar().subscribe({
      next: (data) => {
        this.componentes = data;
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error cargando componentes';
        this.loading = false;
      },
    });
  }

  aplicarFiltro() {
    const t = this.termino.trim().toLowerCase();
    if (!t) {
      this.filtrados = [...this.componentes];
      return;
    }

    this.filtrados = this.componentes.filter((c) => {
      return (
        String(c.id).includes(t) ||
        c.kitCodigo?.toLowerCase().includes(t) ||
        c.kitNombre?.toLowerCase().includes(t) ||
        c.nombreComponente?.toLowerCase().includes(t) ||
        (c.ubicacion || '').toLowerCase().includes(t) ||
        c.estado?.toLowerCase().includes(t)
      );
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: ComponenteRoboticaCreateDto = {
      kitId: Number(v.kitId),
      nombreComponente: String(v.nombreComponente || '').trim(),
      cantidad: Number(v.cantidad),
      estado: v.estado as EstadoComponente,
      ubicacion: (v.ubicacion || '').trim() ? String(v.ubicacion).trim() : null,
      observaciones: (v.observaciones || '').trim() ? String(v.observaciones).trim() : null,
    };

    // CREATE
    if (!this.editando) {
      this.api.crear(dto).subscribe({
        next: (nuevo) => {
          this.componentes.unshift(nuevo);
          this.aplicarFiltro();
          this.limpiar();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // UPDATE
    this.api.actualizar(this.editando.id, dto).subscribe({
      next: (act) => {
        const idx = this.componentes.findIndex((x) => x.id === act.id);
        if (idx > -1) this.componentes[idx] = act;
        this.editando = null;
        this.aplicarFiltro();
        this.limpiar();
      },
      error: (err) => console.error(err),
    });
  }

  editar(row: ComponenteRoboticaApi) {
    this.api.obtener(row.id).subscribe({
      next: (c) => {
        this.editando = c;
        this.form.patchValue({
          kitId: c.kitId,
          nombreComponente: c.nombreComponente,
          cantidad: c.cantidad,
          estado: c.estado,
          ubicacion: c.ubicacion ?? '',
          observaciones: c.observaciones ?? '',
        });
      },
      error: (err) => console.error(err),
    });
  }

  eliminar(row: ComponenteRoboticaApi) {
    this.api.eliminar(row.id).subscribe({
      next: () => {
        this.componentes = this.componentes.filter((x) => x.id !== row.id);
        if (this.editando?.id === row.id) this.editando = null;
        this.aplicarFiltro();
      },
      error: (err) => console.error(err),
    });
  }

  limpiar() {
    this.form.reset({
      kitId: null,
      nombreComponente: '',
      cantidad: 1,
      estado: 'Operativa',
      ubicacion: '',
      observaciones: '',
    });
  }

  refrescar() {
    this.cargarComponentes();
  }
}
