import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

import { KitRoboticaService } from '../../services/kit-robotica.service';
import {
  KitRoboticaApi,
  KitRoboticaCreateDto,
  KitEstado,
} from '../../shared/models/kit-robotica.model';

@Component({
  selector: 'app-kit-robotica',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './kit-robotica.html',
  styleUrls: ['./kit-robotica.css'],
})
export class KitRobotica implements OnInit {
  private fb = inject(FormBuilder);
  private kitService = inject(KitRoboticaService);

  kits: KitRoboticaApi[] = [];
  filtrados: KitRoboticaApi[] = [];

  editando: KitRoboticaApi | null = null;

  termino = '';
  loading = false;
  error: string | null = null;

  form = this.fb.group({
    nombreKit: ['', [Validators.required, Validators.minLength(2)]],
    codigoKit: ['', [Validators.required, Validators.minLength(3)]],
    fechaRegistro: ['', Validators.required],
    estado: ['Operativa' as KitEstado, Validators.required],
    responsable: ['', [Validators.required, Validators.minLength(2)]],
    observaciones: [''],
  });

  ngOnInit(): void {
    // default fecha
    this.form.patchValue({ fechaRegistro: this.hoy() });
    this.cargar();
  }

  cargar() {
    this.loading = true;
    this.error = null;

    this.kitService.listar().subscribe({
      next: (data) => {
        this.kits = data ?? [];
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar kits';
        this.loading = false;
      },
    });
  }

  aplicarFiltro() {
    const t = (this.termino || '').trim().toLowerCase();

    if (!t) {
      this.filtrados = [...this.kits];
      return;
    }

    this.filtrados = this.kits.filter((k) => {
      return (
        String(k.id).includes(t) ||
        (k.nombreKit || '').toLowerCase().includes(t) ||
        (k.codigoKit || '').toLowerCase().includes(t) ||
        (k.responsable || '').toLowerCase().includes(t) ||
        (k.estado || '').toLowerCase().includes(t)
      );
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: KitRoboticaCreateDto = {
      nombreKit: String(v.nombreKit ?? '').trim(),
      codigoKit: String(v.codigoKit ?? '').trim(),
      fechaRegistro: String(v.fechaRegistro ?? '').slice(0, 10),
      estado: (v.estado as KitEstado) ?? 'Operativa',
      responsable: String(v.responsable ?? '').trim(),
      observaciones: (v.observaciones?.trim?.() ? String(v.observaciones).trim() : null) ?? null,
    };

    // CREATE
    if (!this.editando) {
      this.kitService.crear(dto).subscribe({
        next: () => {
          this.limpiar();
          this.cargar();
        },
        error: (err) => console.error(err),
      });
      return;
    }

    // UPDATE
    this.kitService.actualizar(this.editando.id, dto).subscribe({
      next: () => {
        this.editando = null;
        this.limpiar();
        this.cargar();
      },
      error: (err) => console.error(err),
    });
  }

  editarFila(k: KitRoboticaApi) {
    this.editando = k;

    this.form.patchValue({
      nombreKit: k.nombreKit ?? '',
      codigoKit: k.codigoKit ?? '',
      fechaRegistro: this.toInputDate(k.fechaRegistro),
      estado: (k.estado as KitEstado) ?? 'Operativa',
      responsable: k.responsable ?? '',
      observaciones: k.observaciones ?? '',
    });
  }

  cancelarEdicion() {
    this.editando = null;
    this.limpiar();
  }

  eliminarFila(k: KitRoboticaApi) {
    this.kitService.eliminar(k.id).subscribe({
      next: () => this.cargar(),
      error: (err) => console.error(err),
    });
  }

  limpiar() {
    this.form.reset({
      nombreKit: '',
      codigoKit: '',
      fechaRegistro: this.hoy(),
      estado: 'Operativa',
      responsable: '',
      observaciones: '',
    });
  }

  private hoy() {
    return new Date().toISOString().slice(0, 10);
  }

  // por si el backend devuelve ISO (2025-12-17T00:00:00.000Z)
  private toInputDate(v: string | null | undefined): string {
    if (!v) return '';
    return String(v).slice(0, 10);
  }
}
