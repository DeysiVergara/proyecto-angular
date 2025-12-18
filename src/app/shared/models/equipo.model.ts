export type TipoEquipo = 'CPU' | 'Laptop' | 'Monitor' | 'Impresora' | 'Dispositivo' | string;
export type EstadoEquipo = 'Operativo' | 'Mantenimiento' | 'Baja' | string;

export interface EquipoCreateDto {
  tipo: TipoEquipo;

  marca?: string;
  modelo?: string;
  estado?: EstadoEquipo;

  fechaRegistro?: string | null;
  fechaMantenimiento?: string | null;

  procesador?: string | null;
  ram?: string | null;
  disco?: string | null;

  situacion?: string | null;
  placa?: string | null;

  fuentePoder?: string | null;

  tamanoPantalla?: string | null;
  resolucionMaxima?: string | null;

  cp?: string | null;
  vga?: string | null;

  cantidadSalida?: string | null;
  voltajeNominal?: string | null;
}

// Lo que devuelve el backend (idealmente incluye id y codigo)
export interface EquipoApi extends EquipoCreateDto {
  id: number;
  codigo: string; // CPU01, LAP01, etc.
  nombre?: string; // opcional; si no viene, lo calculas
}

// Lo que tu tabla usa (mínimo para renderizar)
export interface EquipoTabla {
  id: number;
  tipo: TipoEquipo;
  codigo: string;
  nombre: string;
  marca: string;
  estado: EstadoEquipo;
}
