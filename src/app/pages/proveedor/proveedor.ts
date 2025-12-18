import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import {
  ProveedoresService,
  ProveedorApi,
  ProveedorCreateDto,
} from '../../services/proveedor.service';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './proveedor.html',
  styleUrls: ['./proveedor.css'],
})
export class ProveedoresComponent implements OnInit {
  private proveedoresService = inject(ProveedoresService);
  private fb = inject(FormBuilder);

  proveedores: ProveedorApi[] = [];
  filtrados: ProveedorApi[] = [];

  editando: ProveedorApi | null = null;

  termino = '';
  loading = false;
  error: string | null = null;

  form = this.fb.group({
    nombreEmpresa: ['', [Validators.required, Validators.minLength(2)]],
    ruc: ['', [Validators.required, Validators.minLength(8)]],

    rubro: [''],
    telefono: [''],
    correo: ['', [Validators.email]],
    direccion: [''],
    contacto: [''],
    productos: [''],
    frecuenciaCompra: [''],
    comentarios: [''],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar() {
    this.loading = true;
    this.error = null;

    this.proveedoresService.listar().subscribe({
      next: (data) => {
        this.proveedores = data;
        this.aplicarFiltro();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error cargando proveedores';
        this.loading = false;
      },
    });
  }

  aplicarFiltro() {
    const t = this.termino.trim().toLowerCase();
    if (!t) {
      this.filtrados = [...this.proveedores];
      return;
    }

    this.filtrados = this.proveedores.filter((p) => {
      return (
        (p.nombreEmpresa || '').toLowerCase().includes(t) ||
        (p.ruc || '').toLowerCase().includes(t) ||
        (p.rubro || '').toLowerCase().includes(t) ||
        (p.telefono || '').toLowerCase().includes(t)
      );
    });
  }

  buscar() {
    // filtro local (rápido)
    this.aplicarFiltro();

    // si quieres filtro por backend, usa:
    // this.loading = true;
    // this.proveedoresService.listar(this.termino).subscribe({ ... });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const dto: ProveedorCreateDto = {
      nombreEmpresa: (v.nombreEmpresa || '').trim(),
      ruc: (v.ruc || '').trim(),
      rubro: v.rubro?.trim() ? String(v.rubro).trim() : null,
      telefono: v.telefono?.trim() ? String(v.telefono).trim() : null,
      correo: v.correo?.trim() ? String(v.correo).trim() : null,
      direccion: v.direccion?.trim() ? String(v.direccion).trim() : null,
      contacto: v.contacto?.trim() ? String(v.contacto).trim() : null,
      productos: v.productos?.trim() ? String(v.productos).trim() : null,
      frecuenciaCompra: v.frecuenciaCompra?.trim() ? String(v.frecuenciaCompra).trim() : null,
      comentarios: v.comentarios?.trim() ? String(v.comentarios).trim() : null,
    };

    // CREATE
    if (!this.editando) {
      this.proveedoresService.crear(dto).subscribe({
        next: (nuevo) => {
          this.proveedores.unshift(nuevo);
          this.aplicarFiltro();
          this.limpiar();
        },
        error: (err) => {
          console.error(err);
          this.error = err?.error?.message || 'Error creando proveedor';
        },
      });
      return;
    }

    // UPDATE
    this.proveedoresService.actualizar(this.editando.id, dto).subscribe({
      next: (actualizado) => {
        const idx = this.proveedores.findIndex((p) => p.id === actualizado.id);
        if (idx > -1) this.proveedores[idx] = actualizado;
        this.editando = null;
        this.aplicarFiltro();
        this.limpiar();
      },
      error: (err) => {
        console.error(err);
        this.error = err?.error?.message || 'Error actualizando proveedor';
      },
    });
  }

  editar(p: ProveedorApi) {
    this.editando = p;

    this.form.patchValue({
      nombreEmpresa: p.nombreEmpresa ?? '',
      ruc: p.ruc ?? '',
      rubro: p.rubro ?? '',
      telefono: p.telefono ?? '',
      correo: p.correo ?? '',
      direccion: p.direccion ?? '',
      contacto: p.contacto ?? '',
      productos: p.productos ?? '',
      frecuenciaCompra: p.frecuenciaCompra ?? '',
      comentarios: p.comentarios ?? '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion() {
    this.editando = null;
    this.limpiar();
  }

  eliminar(p: ProveedorApi) {
    if (!confirm(`¿Eliminar proveedor: ${p.nombreEmpresa}?`)) return;

    this.proveedoresService.eliminar(p.id).subscribe({
      next: () => {
        if (this.editando?.id === p.id) this.editando = null;
        this.proveedores = this.proveedores.filter((x) => x.id !== p.id);
        this.aplicarFiltro();
      },
      error: (err) => {
        console.error(err);
        this.error = err?.error?.message || 'Error eliminando proveedor';
      },
    });
  }

  limpiar() {
    this.form.reset({
      nombreEmpresa: '',
      ruc: '',
      rubro: '',
      telefono: '',
      correo: '',
      direccion: '',
      contacto: '',
      productos: '',
      frecuenciaCompra: '',
      comentarios: '',
    });
  }
}
