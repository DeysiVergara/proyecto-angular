import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  SolicitudCompraService,
  SolicitudCompraApi,
  SolicitudCompraCreateDto,
} from '../../services/solicitud-compra.service';

@Component({
  selector: 'app-solicitud-compra',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './solicitud-compra.html', // ✅ sin espacios
  styleUrls: ['./solicitud-compra.css'],
})
export class SolicitudCompraComponent implements OnInit {
  private solicitudService = inject(SolicitudCompraService);
  private fb = inject(FormBuilder);

  // estado UI
  solicitudes: SolicitudCompraApi[] = [];
  filtradas: SolicitudCompraApi[] = [];
  editando: SolicitudCompraApi | null = null;

  termino = '';
  loading = false;
  error: string | null = null;

  // form
  form = this.fb.group({
    nombreInsumo: ['', [Validators.required, Validators.minLength(2)]],
    cantidad: [1, [Validators.required, Validators.min(1)]],
    tipoInsumo: ['', Validators.required],

    motivo: ['', [Validators.required, Validators.minLength(5)]],
    fechaSolicitud: [this.hoy(), Validators.required],

    prioridad: ['Media', Validators.required],
    solicitadoPor: ['', Validators.required],
    estado: ['Pendiente', Validators.required],

    observaciones: [''],
    fechaAprobacion: [''],
  });

  // =====================
  // ciclo de vida
  // =====================
  ngOnInit(): void {
    this.cargar();
  }

  // =====================
  // cargar
  // =====================
  cargar() {
    this.loading = true;
    this.error = null;

    this.solicitudService.listar().subscribe({
      next: (data) => {
        this.solicitudes = data;
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error cargando solicitudes';
        this.loading = false;
      },
    });
  }

  // =====================
  // buscar (filtro local)
  // =====================
  aplicarFiltro() {
    const t = (this.termino || '').trim().toLowerCase();

    if (!t) {
      this.filtradas = [...this.solicitudes];
      return;
    }

    this.filtradas = this.solicitudes.filter((s) => {
      return (
        String(s.id).includes(t) ||
        (s.nombreInsumo || '').toLowerCase().includes(t) ||
        (s.tipoInsumo || '').toLowerCase().includes(t) ||
        (s.solicitadoPor || '').toLowerCase().includes(t) ||
        (s.estado || '').toLowerCase().includes(t)
      );
    });
  }

  // =====================
  // guardar (crear/editar)
  // =====================
  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: SolicitudCompraCreateDto = {
      nombreInsumo: v.nombreInsumo!,
      cantidad: Number(v.cantidad),
      tipoInsumo: v.tipoInsumo!,
      motivo: v.motivo!,
      fechaSolicitud: v.fechaSolicitud!,
      prioridad: (v.prioridad as 'Alta' | 'Media' | 'Baja') ?? 'Media',
      estado: (v.estado as 'Pendiente' | 'Aprobado' | 'Rechazado') ?? 'Pendiente',
      solicitadoPor: v.solicitadoPor!,
      observaciones: v.observaciones ? String(v.observaciones) : null,
      fechaAprobacion: v.fechaAprobacion ? String(v.fechaAprobacion) : null,
    };

    // CREAR
    if (!this.editando) {
      this.solicitudService.crear(dto).subscribe({
        next: () => {
          this.limpiar();
          this.cargar();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // ACTUALIZAR
    this.solicitudService.actualizar(this.editando.id, dto).subscribe({
      next: () => {
        this.editando = null;
        this.limpiar();
        this.cargar();
      },
      error: (err) => console.error(err),
    });
  }

  // =====================
  // editar / eliminar
  // =====================
  editar(s: SolicitudCompraApi) {
    this.editando = s;

    this.form.patchValue({
      nombreInsumo: s.nombreInsumo,
      cantidad: s.cantidad,
      tipoInsumo: s.tipoInsumo,
      motivo: s.motivo,
      fechaSolicitud: this.toDateInput(s.fechaSolicitud),
      prioridad: s.prioridad,
      solicitadoPor: s.solicitadoPor,
      estado: s.estado,
      observaciones: s.observaciones ?? '',
      fechaAprobacion: this.toDateInput(s.fechaAprobacion),
    });
  }

  cancelarEdicion() {
    this.editando = null;
    this.limpiar();
  }

  eliminar(s: SolicitudCompraApi) {
    const ok = confirm(`¿Eliminar solicitud #${s.id}?`);
    if (!ok) return;

    this.solicitudService.eliminar(s.id).subscribe({
      next: () => {
        if (this.editando?.id === s.id) this.editando = null;
        this.cargar();
      },
      error: (err) => console.error(err),
    });
  }

  // =====================
  // helpers
  // =====================
  limpiar() {
    this.form.reset({
      nombreInsumo: '',
      cantidad: 1,
      tipoInsumo: '',
      motivo: '',
      fechaSolicitud: this.hoy(),
      prioridad: 'Media',
      solicitadoPor: '',
      estado: 'Pendiente',
      observaciones: '',
      fechaAprobacion: '',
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
}
