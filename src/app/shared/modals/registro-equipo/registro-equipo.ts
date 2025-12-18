import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// ===== modelo para la tabla =====
interface EquipoTabla {
  id: number;
  tipo: string;
  nombre: string; // mostramos el código como nombre
  marca: string; // usamos "modelo" como marca
  estado: string; // situacion
}

@Component({
  selector: 'app-registro-equipo',
  standalone: true,
  // 👇 aquí está la magia: importamos todo lo que usa el HTML
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registro-equipo.html',
  styleUrls: ['./registro-equipo.css'],
})
export class RegistroEquipoComponent implements OnChanges {
  @Input() titulo: string = 'Registro de Equipo';
  @Input() tipo: string = ''; // cpu, laptop, dispositivo...
  @Input() imagenUrl: string = ''; // imagen de la card
  @Output() cerrar = new EventEmitter<void>();

  form!: FormGroup;

  // ===== datos de la tabla =====
  equipos: EquipoTabla[] = [];
  filtrados: EquipoTabla[] = [];
  private nextId = 1;
  editando: EquipoTabla | null = null;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      codigo: ['', Validators.required],
      tipo: [{ value: '', disabled: true }],
      procesador: [''],
      ram: [''],
      disco: [''],
      modelo: [''],
      situacion: ['Operativa'],
      fechaRegistro: [''],
      fechaMantenimiento: [''],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tipo'] && this.tipo) {
      this.form.patchValue({ tipo: this.tipo });
    }
  }

  // ===== GUARDAR (agrega o actualiza) =====
  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const registro: EquipoTabla = {
      id: this.editando ? this.editando.id : this.nextId++,
      tipo: this.tipo,
      nombre: v.codigo,
      marca: v.modelo || '-',
      estado: v.situacion,
    };

    if (!this.editando) {
      this.equipos.push(registro);
    } else {
      const idx = this.equipos.findIndex((e) => e.id === this.editando!.id);
      if (idx > -1) this.equipos[idx] = registro;
      this.editando = null;
    }

    this.actualizarFiltrados();

    this.form.reset({
      tipo: this.tipo,
      situacion: 'Operativa',
    });
  }

  // ===== EDITAR fila de la tabla =====
  editarEquipo(reg: EquipoTabla) {
    this.editando = reg;

    this.form.patchValue({
      codigo: reg.nombre,
      tipo: reg.tipo,
      modelo: reg.marca,
      situacion: reg.estado,
    });
  }

  // ===== ELIMINAR fila de la tabla =====
  eliminarEquipo(reg: EquipoTabla) {
    this.equipos = this.equipos.filter((e) => e.id !== reg.id);
    this.actualizarFiltrados();

    if (this.editando?.id === reg.id) {
      this.editando = null;
      this.form.reset({
        tipo: this.tipo,
        situacion: 'Operativa',
      });
    }
  }

  // ===== refresca la lista mostrada =====
  actualizarFiltrados() {
    this.filtrados = [...this.equipos];
  }

  cancelar() {
    this.cerrar.emit();
  }
}
