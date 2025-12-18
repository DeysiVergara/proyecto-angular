import { Component, EventEmitter, Output, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  SolicitudCompraService,
  SolicitudCompraApi,
} from '../../services/solicitud-compra.service';

@Component({
  selector: 'app-solicitud-tabla',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './solicitud-tabla.html',
  styleUrls: ['./solicitud-tabla.css'],
})
export class SolicitudTablaComponent implements OnInit {
  private solicitudService = inject(SolicitudCompraService);

  @Output() editar = new EventEmitter<SolicitudCompraApi>(); // para llenar el form arriba

  solicitudes: SolicitudCompraApi[] = [];
  filtradas: SolicitudCompraApi[] = [];

  termino = '';
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    this.cargar(); // ✅ se carga apenas entra a la ruta
  }
  // Llamas a esto desde el padre cuando quieras refrescar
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

  onEditar(s: SolicitudCompraApi) {
    this.editar.emit(s);
  }

  onEliminar(s: SolicitudCompraApi) {
    const ok = confirm(`¿Eliminar solicitud #${s.id}?`);
    if (!ok) return;

    this.solicitudService.eliminar(s.id).subscribe({
      next: () => this.cargar(),
      error: (err) => console.error(err),
    });
  }
}
