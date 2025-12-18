export type KitEstado = 'Operativa' | 'Incompleto';

export interface KitRoboticaApi {
  id: number;
  nombreKit: string;
  codigoKit: string;
  fechaRegistro: string; // YYYY-MM-DD
  estado: KitEstado;
  responsable: string;
  observaciones: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface KitRoboticaCreateDto {
  nombreKit: string;
  codigoKit: string;
  fechaRegistro: string; // YYYY-MM-DD
  estado: KitEstado;
  responsable: string;
  observaciones?: string | null;
}
