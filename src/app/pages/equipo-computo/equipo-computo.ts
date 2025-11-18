import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgregarCategoriaModalComponent } from '../../shared/agregar-categoria-modal/agregar-categoria-modal.component';
import { CardsEquiposComponent } from '../../features/equipos/cards-equipos/cards-equipos';
@Component({
  selector: 'app-equipo-computo',
  standalone: true,
  imports: [CommonModule, AgregarCategoriaModalComponent, CardsEquiposComponent],
  templateUrl: './equipo-computo.html',
  styleUrls: ['./equipo-computo.css'],
})
export class EquipoComputoComponent {
  // 👇 enlaza con la ref de plantilla #modal
  @ViewChild('modal') modal!: AgregarCategoriaModalComponent;

  abrirModal() {
    this.modal.open(); // ya no será undefined
  }

  onSaved(cat: any) {
    console.log('Categoría creada', cat);
    // refrescar lista si corresponde
  }
}
