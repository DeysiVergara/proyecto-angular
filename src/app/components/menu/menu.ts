import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface MenuItem {
  label: string;
  route: string;
}

interface MenuSection {
  title: string;
  icon: string;
  isOpen: boolean;
  items: MenuItem[];
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './menu.html',
  styleUrls: ['./menu.css'],
})
export class MenuComponent {
  sections: MenuSection[] = [
    {
      title: 'INVENTARIO',
      icon: '📦',
      isOpen: true,
      items: [{ label: 'Equipos de cómputo', route: '/equipos' }],
    },
    {
      title: 'MANTENIMIENTO',
      icon: '🛠️',
      isOpen: false,
      items: [],
    },
    {
      title: 'OPERACIONES',
      icon: '🏭',
      isOpen: false,
      items: [],
    },
    {
      title: 'INSUMOS',
      icon: '🧴',
      isOpen: false,
      items: [
        { label: 'Insumos', route: '/insumos/registro-insumos' },
        { label: 'Solicitud de compra', route: '/insumos/solicitud-compra' },
        { label: 'Proveedores', route: '/proveedores' },
      ],
    },
    {
      title: 'ROBÓTICA',
      icon: '🤖',
      isOpen: false,
      items: [
        { label: 'Kit de robótica', route: '/kit-robotica' },
        { label: 'Componentes y partes', route: '/componentes-partes' },
        { label: 'Proyecto en curso', route: '/proyecto-curso' },
      ],
    },
    {
      title: 'REPORTES',
      icon: '📊',
      isOpen: false,
      items: [
        { label: 'Reportes Equipos', route: '/equipos-tabla' },
        { label: 'Reportes Solicitudes', route: '/insumos/solicitudes-tabla' },
      ],
    },
    {
      title: 'CONFIGURACIÓN',
      icon: '⚙️',
      isOpen: false,
      items: [],
    },
  ];

  toggleSection(section: MenuSection) {
    section.isOpen = !section.isOpen;
  }
}
