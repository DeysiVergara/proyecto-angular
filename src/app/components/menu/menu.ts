import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MenuSection {
  title: string;
  icon: string; // aquí luego pones tu icono real
  isOpen: boolean;
  items: string[];
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrls: ['./menu.css'],
})
export class MenuComponent {
  sections: MenuSection[] = [
    {
      title: 'INVENTARIO',
      icon: '📦', // 👉 reemplaza por tu icono
      isOpen: true,
      items: [
        'Equipos de cómputo',
        'Dispositivos y periféricos',
        'Materiales y equipamiento',
        'Herramientas',
      ],
    },
    {
      title: 'MANTENIMIENTO',
      icon: '🛠️',
      isOpen: false,
      items: ['Cronograma', 'Historial', 'Checklist'],
    },
    {
      title: 'OPERACIONES',
      icon: '🏭',
      isOpen: false,
      items: ['Control de préstamos', 'Gestión de incidentes', 'Programas instalados'],
    },
    {
      title: 'INSUMOS',
      icon: '🧴',
      isOpen: false,
      items: [
        'Inventario de consumibles',
        'Control de existencias',
        'Solicitudes de compra',
        'Proveedores',
      ],
    },
    {
      title: 'ROBÓTICA',
      icon: '🤖',
      isOpen: false,
      items: [
        'Kit de robótica',
        'Componentes y partes',
        'Proyectos en curso',
        'Documentación técnica',
      ],
    },
    {
      title: 'REPORTES',
      icon: '📊',
      isOpen: false,
      items: ['Dashboard general', 'Estadísticas', 'Alertas y vencimientos'],
    },
    {
      title: 'CONFIGURACIÓN',
      icon: '⚙️',
      isOpen: false,
      items: [
        'Usuarios y permisos',
        'Categorías y clasificaciones',
        'Backup del sistema',
        'Personalización',
      ],
    },
  ];

  toggleSection(section: MenuSection) {
    section.isOpen = !section.isOpen;
  }
}
