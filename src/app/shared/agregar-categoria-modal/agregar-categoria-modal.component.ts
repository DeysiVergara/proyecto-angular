import { Component, ElementRef, EventEmitter, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-agregar-categoria-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './agregar-categoria-modal.component.html',
  styleUrls: ['./agregar-categoria-modal.component.css'],
})
export class AgregarCategoriaModalComponent {
  @ViewChild('dlg') dlg!: ElementRef<HTMLDialogElement>;
  @Output() saved = new EventEmitter<any>(); // emite el objeto creado

  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  loading = false;
  error = '';

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],
    tipo: [''],
  });

  open() {
    this.error = '';
    this.form.reset({ nombre: '', descripcion: '', tipo: '' });
    this.dlg.nativeElement.showModal();
  }

  close() {
    this.dlg.nativeElement.close();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';

    this.http.post('http://localhost:3000/api/categorias', this.form.value).subscribe({
      next: (resp) => {
        this.loading = false;
        this.saved.emit(resp);
        this.close();
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.error || 'Error guardando';
      },
    });
  }
}
