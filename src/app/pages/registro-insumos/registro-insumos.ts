import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

import {
  InsumosService,
  InsumoApi,
  InsumoCreateDto,
  ProveedorApi,
} from '../../services/registro-insumos.service';

@Component({
  selector: 'app-insumos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './registro-insumos.html',
  styleUrls: ['./registro-insumos.css'],
})
export class InsumosComponent implements OnInit {
  private insumosService = inject(InsumosService);
  private fb = inject(FormBuilder);

  // tabla
  insumos: InsumoApi[] = [];
  filtrados: InsumoApi[] = [];
  termino = '';

  // proveedores
  proveedores: ProveedorApi[] = [];

  // estados UI
  loading = false;
  error: string | null = null;

  // edición
  editando: InsumoApi | null = null;

  // para mostrar ID/fechaActualizacion (no van en el DTO)
  get idMostrado(): string {
    return this.editando ? String(this.editando.id) : 'Auto';
  }

  get fechaActualizacionMostrada(): string {
    return this.editando?.fechaActualizacion
      ? this.toReadableDateTime(this.editando.fechaActualizacion)
      : '-';
  }

  // form (orden según tu imagen / backend)
  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    categoria: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],

    cantidadActual: [0, [Validators.required, Validators.min(0)]],
    unidad: ['', Validators.required],
    stockMinimo: [0, [Validators.required, Validators.min(0)]],

    estado: ['Activo' as 'Activo' | 'Inactivo' | 'Agotado', Validators.required],

    proveedorId: [null as number | null], // opcional
    costoUnitario: [null as number | null], // opcional

    fechaIngreso: [this.hoy(), Validators.required],
  });

  ngOnInit(): void {
    this.cargarProveedores();
    this.cargarInsumos();
  }

  cargarProveedores() {}

  cargarInsumos() {
    this.loading = true;
    this.error = null;

    this.insumosService.listar().subscribe({
      next: (data) => {
        this.insumos = data;
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar insumos';
        this.loading = false;
      },
    });
  }

  aplicarFiltro() {
    const t = (this.termino || '').trim().toLowerCase();
    if (!t) {
      this.filtrados = [...this.insumos];
      return;
    }

    this.filtrados = this.insumos.filter((i) => {
      return (
        String(i.id).includes(t) ||
        (i.nombre || '').toLowerCase().includes(t) ||
        (i.categoria || '').toLowerCase().includes(t) ||
        (i.estado || '').toLowerCase().includes(t) ||
        (i.proveedorNombre || '').toLowerCase().includes(t)
      );
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const proveedorId = v.proveedorId == null ? null : Number(v.proveedorId);

    const costoUnitario = v.costoUnitario == null ? null : Number(v.costoUnitario);

    const dto: InsumoCreateDto = {
      nombre: v.nombre!,
      categoria: v.categoria!,
      descripcion: v.descripcion?.trim() ? String(v.descripcion) : null,

      cantidadActual: Number(v.cantidadActual ?? 0),
      unidad: v.unidad!,
      stockMinimo: Number(v.stockMinimo ?? 0),

      estado: v.estado!,

      proveedorId, // ✅ ahora sin ''
      costoUnitario, // ✅ ahora sin ''

      fechaIngreso: v.fechaIngreso!,
    };

    // CREATE
    if (!this.editando) {
      this.insumosService.crear(dto).subscribe({
        next: (nuevo) => {
          this.insumos.unshift(nuevo);
          this.aplicarFiltro();
          this.limpiar();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // UPDATE
    this.insumosService.actualizar(this.editando.id, dto).subscribe({
      next: (actualizado) => {
        const idx = this.insumos.findIndex((x) => x.id === actualizado.id);
        if (idx > -1) this.insumos[idx] = actualizado;
        this.editando = null;
        this.aplicarFiltro();
        this.limpiar();
      },
      error: (err) => console.error(err),
    });
  }

  editar(i: InsumoApi) {
    this.editando = i;

    this.form.patchValue({
      nombre: i.nombre ?? '',
      categoria: i.categoria ?? '',
      descripcion: i.descripcion ?? '',
      cantidadActual: i.cantidadActual ?? 0,
      unidad: i.unidad ?? '',
      stockMinimo: i.stockMinimo ?? 0,
      estado: (i.estado as any) ?? 'Activo',
      proveedorId: i.proveedorId ?? null,
      costoUnitario: i.costoUnitario ?? null,
      fechaIngreso: this.toDateInput(i.fechaIngreso),
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion() {
    this.editando = null;
    this.limpiar();
  }

  eliminar(i: InsumoApi) {
    const ok = confirm(`¿Eliminar insumo #${i.id} (${i.nombre})?`);
    if (!ok) return;

    this.insumosService.eliminar(i.id).subscribe({
      next: () => {
        if (this.editando?.id === i.id) this.editando = null;
        this.insumos = this.insumos.filter((x) => x.id !== i.id);
        this.aplicarFiltro();
      },
      error: (err) => console.error(err),
    });
  }

  limpiar() {
    this.form.reset({
      nombre: '',
      categoria: '',
      descripcion: '',
      cantidadActual: 0,
      unidad: '',
      stockMinimo: 0,
      estado: 'Activo',
      proveedorId: null,
      costoUnitario: null,
      fechaIngreso: this.hoy(),
    });
  }

  private hoy() {
    return new Date().toISOString().slice(0, 10);
  }

  private toDateInput(v: any): string {
    if (!v) return '';
    if (typeof v === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
      if (v.includes('T')) return v.slice(0, 10);
    }
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  }

  private toReadableDateTime(v: any): string {
    const d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleString();
  }
}
