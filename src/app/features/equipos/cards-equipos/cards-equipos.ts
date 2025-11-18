import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type Card = { id: number; titulo: string; img: string; color?: string };

@Component({
  selector: 'app-cards-equipos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-equipos.html',
  styleUrls: ['./cards-equipos.css'],
})
export class CardsEquiposComponent {
  @Input() cards: Card[] = [
    { id: 1, titulo: 'CPU', img: 'assets/cpu.png' },
    { id: 2, titulo: 'Laptops', img: 'assets/laptop.png' },
    { id: 3, titulo: 'Dispositivos\nMaus y Teclados', img: 'assets/mouse.png' },
    // { id: 4, titulo: 'Monitores', img: 'assets/equipos/monitor.png' },
    // { id: 5, titulo: 'Impresoras', img: 'assets/equipos/printer.png' },
  ];

  onClick(card: Card) {
    // aquí navegas o abres modal, según tu flujo
    console.log('click:', card);
  }
}
