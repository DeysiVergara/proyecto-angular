import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CategoriasService } from '../../../services/categorias.service';

@Component({
  selector: 'app-agregar-categoria',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './agregar-categoria.html',
  styleUrl: './agregar-categoria.css',
})
export class AgregarCategoriaComponent {
  private fb = inject(FormBuilder);
  private categoriasSvc = inject(CategoriasService);
  private router = inject(Router);

  loading = false;
  ok = false;
  error = '';

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],
    tipo: [''],
  });

  onSubmit() {
    this.error = '';
    this.ok = false;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;

    this.categoriasSvc.crearCategoria(this.form.value as any).subscribe({
      next: () => {
        this.loading = false;
        this.ok = true;
        // navegar si quieres directo a la lista
        // this.router.navigateByUrl('/categorias');
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.error || 'Error guardando';
      },
    });
  }

  volver() {
    this.router.navigateByUrl('/');
  }
}
