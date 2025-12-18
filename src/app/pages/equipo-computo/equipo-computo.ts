import { Component, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgregarCategoriaModalComponent } from '../../shared/agregar-categoria-modal/agregar-categoria-modal.component';
import { CardsEquiposComponent } from '../../features/equipos/cards-equipos/cards-equipos';
import { RegistroEquipoComponent } from '../registro-equipo/registro-equipo';

// 👇 ya no usamos Card, ahora trabajamos con Categoria del servicio
import { CategoriasService, Categoria } from '../../services/categorias.service';

@Component({
  selector: 'app-equipo-computo',
  standalone: true,
  imports: [
    CommonModule,
    CardsEquiposComponent,
    RegistroEquipoComponent,
    AgregarCategoriaModalComponent,
  ],
  templateUrl: './equipo-computo.html',
  styleUrls: ['./equipo-computo.css'],
})
export class EquipoComputoComponent implements OnInit {
  categorias: Categoria[] = [];
  loading = true;
  error = false;

  selectedType: string | null = null;
  equiposFiltrados: any[] = [];

  // 👉 ahora la card seleccionada es una Categoria, no Card
  selectedCard: Categoria | null = null;

  constructor(private categoriasService: CategoriasService) {}

  ngOnInit(): void {
    this.categoriasService.getCategorias().subscribe({
      next: (cats) => {
        this.categorias = cats;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
        this.error = true;
        this.loading = false;
      },
    });
  }

  /** Se ejecuta cuando el child <app-cards-equipos> emite un click */
  onCardClick(card: Categoria) {
    this.selectedCard = card;
    this.selectedType = card.tipo; // si quieres seguir usando selectedType
  }

  /** Cierra el panel de registro y vuelve a las cards */
  cerrarRegistro() {
    this.selectedCard = null;
    this.selectedType = null;
  }

  @ViewChild('categoriaModal')
  categoriaModal!: AgregarCategoriaModalComponent;

  abrirModalCategoria() {
    this.categoriaModal.open();
  }

  onCategoriaSaved(cat: Categoria) {
    console.log('Categoría creada', cat);
    // puedes añadirla a la lista local para que se vea sin recargar:
    this.categorias.push(cat);
  }
}
