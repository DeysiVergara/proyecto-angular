import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EquipoService } from '../../services/equipo.service';
import { EquipoApi, EquipoTabla } from '../../shared/models/equipo.model';

@Component({
  selector: 'app-equipos-tabla',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './equipo_tabla.html',
  styleUrls: ['./equipo-tabla.css'],
})
export class EquiposTablaComponent implements OnInit {
  equipos: EquipoTabla[] = [];
  filtrados: EquipoTabla[] = [];

  tipos: string[] = [];
  tipoFiltro = 'todos';
  termino = '';

  loading = false;
  error: string | null = null;

  constructor(private equipoService: EquipoService) {}

  private aFilaTabla(e: EquipoApi): EquipoTabla {
    return {
      id: e.id,
      tipo: e.tipo,
      codigo: e.codigo,
      nombre: (e.nombre ?? e.codigo) || '',
      marca: e.marca ?? e.modelo ?? '',
      estado: e.estado ?? 'Operativo',
    };
  }

  ngOnInit(): void {
    this.cargarEquipos();
  }

  cargarEquipos() {
    this.loading = true;
    this.equipoService.getEquipos().subscribe({
      next: (data: EquipoApi[]) => {
        const filas = data.map((e) => this.aFilaTabla(e));
        this.equipos = filas;
        this.filtrados = filas;
        this.tipos = Array.from(new Set(filas.map((e) => e.tipo)));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar equipos';
        this.loading = false;
      },
    });
  }

  aplicarFiltros() {
    let lista = [...this.equipos];

    if (this.tipoFiltro !== 'todos') {
      lista = lista.filter((e) => e.tipo === this.tipoFiltro);
    }

    if (this.termino.trim()) {
      const t = this.termino.toLowerCase();
      lista = lista.filter(
        (e) =>
          e.nombre.toLowerCase().includes(t) ||
          e.id.toString().includes(t) ||
          e.marca?.toLowerCase().includes(t)
      );
    }

    this.filtrados = lista;
  }
}
