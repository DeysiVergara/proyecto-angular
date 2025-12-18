import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  ProyectosRoboticaService,
  ProyectoRoboticaApi,
  ProyectoRoboticaCreateDto,
  KitRoboticaOption,
  ProyectoEstado,
} from '../../services/proyectos-robotica.service';

@Component({
  selector: 'app-proyecto-en-curso',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './proyecto-curso.html',
  styleUrls: ['./proyecto-curso.css'],
})
export class ProyectoCurso implements OnInit {
  private svc = inject(ProyectosRoboticaService);
  private fb = inject(FormBuilder);

  kits: KitRoboticaOption[] = [];

  proyectos: ProyectoRoboticaApi[] = [];
  filtrados: ProyectoRoboticaApi[] = [];

  editando: ProyectoRoboticaApi | null = null;

  termino = '';
  loading = false;
  error: string | null = null;

  estados: ProyectoEstado[] = ['En Curso', 'Incompleto', 'Finalizado'];

  form = this.fb.group({
    kitId: [null as number | null, Validators.required],
    nombreProyecto: ['', [Validators.required, Validators.minLength(2)]],
    responsable: ['', [Validators.required, Validators.minLength(2)]],
    fechaInicio: [this.hoy(), Validators.required],
    fechaFin: [''],
    estado: ['En Curso' as ProyectoEstado, Validators.required],
    descripcion: [''],
  });

  ngOnInit(): void {
    this.cargarKits();
    this.cargarProyectos();
  }

  private hoy() {
    return new Date().toISOString().slice(0, 10);
  }

  private toDateInput(v: string | null | undefined) {
    if (!v) return '';
    return String(v).slice(0, 10);
  }

  cargarKits() {
    this.svc.kitsOptions().subscribe({
      next: (data) => (this.kits = data),
      error: (err) => console.error(err),
    });
  }

  cargarProyectos() {
    this.loading = true;
    this.error = null;

    this.svc.listar().subscribe({
      next: (data) => {
        this.proyectos = data;
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error cargando proyectos';
        this.loading = false;
      },
    });
  }

  aplicarFiltro() {
    const t = (this.termino || '').trim().toLowerCase();
    if (!t) {
      this.filtrados = [...this.proyectos];
      return;
    }

    this.filtrados = this.proyectos.filter((p) => {
      return (
        String(p.id).includes(t) ||
        (p.codigoKit || '').toLowerCase().includes(t) ||
        (p.nombreKit || '').toLowerCase().includes(t) ||
        (p.nombreProyecto || '').toLowerCase().includes(t) ||
        (p.responsable || '').toLowerCase().includes(t) ||
        (p.estado || '').toLowerCase().includes(t)
      );
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: ProyectoRoboticaCreateDto = {
      kitId: Number(v.kitId),
      nombreProyecto: String(v.nombreProyecto).trim(),
      responsable: String(v.responsable).trim(),
      fechaInicio: this.toDateInput(v.fechaInicio),
      fechaFin: this.toDateInput(v.fechaFin) || null,
      estado: v.estado as ProyectoEstado,
      descripcion: (v.descripcion || '').trim() ? String(v.descripcion).trim() : null,
    };

    // CREATE
    if (!this.editando) {
      this.svc.crear(dto).subscribe({
        next: (nuevo) => {
          this.proyectos.unshift(nuevo);
          this.aplicarFiltro();
          this.limpiar();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // UPDATE
    this.svc.actualizar(this.editando.id, dto).subscribe({
      next: (actualizado) => {
        const idx = this.proyectos.findIndex((x) => x.id === actualizado.id);
        if (idx > -1) this.proyectos[idx] = actualizado;
        this.editando = null;
        this.aplicarFiltro();
        this.limpiar();
      },
      error: (err) => console.error(err),
    });
  }

  editar(p: ProyectoRoboticaApi) {
    this.editando = p;

    this.form.patchValue({
      kitId: p.kitId,
      nombreProyecto: p.nombreProyecto,
      responsable: p.responsable,
      fechaInicio: this.toDateInput(p.fechaInicio),
      fechaFin: this.toDateInput(p.fechaFin),
      estado: p.estado,
      descripcion: p.descripcion ?? '',
    });
  }

  cancelarEdicion() {
    this.editando = null;
    this.limpiar();
  }

  eliminar(p: ProyectoRoboticaApi) {
    this.svc.eliminar(p.id).subscribe({
      next: () => {
        this.proyectos = this.proyectos.filter((x) => x.id !== p.id);
        this.aplicarFiltro();
        if (this.editando?.id === p.id) this.editando = null;
      },
      error: (err) => console.error(err),
    });
  }

  limpiar() {
    this.form.reset({
      kitId: null,
      nombreProyecto: '',
      responsable: '',
      fechaInicio: this.hoy(),
      fechaFin: '',
      estado: 'En Curso',
      descripcion: '',
    });
  }
}
