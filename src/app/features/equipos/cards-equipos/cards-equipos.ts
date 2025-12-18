import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Categoria } from '../../../services/categorias.service';

@Component({
  selector: 'app-cards-equipos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-equipos.html',
  styleUrls: ['./cards-equipos.css'],
})
export class CardsEquiposComponent {
  @Input() cards: Categoria[] = [];

  @Output() cardClicked = new EventEmitter<Categoria>();
  @Output() addClicked = new EventEmitter<void>();

  onClick(card: Categoria) {
    this.cardClicked.emit(card);
  }

  onAdd() {
    this.addClicked.emit();
  }
}
