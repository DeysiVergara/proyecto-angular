import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type EstadoComponente = 'Operativa' | 'Incompleto' | 'Incompleta';

export interface KitOption {
  id: number;
  codigo: string;
  nombre: string;
}

export interface ComponenteRoboticaApi {
  id: number;
  kitId: number;
  kitCodigo: string;
  kitNombre: string;

  nombreComponente: string;
  cantidad: number;
  estado: EstadoComponente;
  ubicacion: string | null;
  observaciones: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface ComponenteRoboticaCreateDto {
  kitId: number;
  nombreComponente: string;
  cantidad: number;
  estado: EstadoComponente;
  ubicacion?: string | null;
  observaciones?: string | null;
}

@Injectable({ providedIn: 'root' })
export class ComponentesRoboticaService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api/componentes-robotica';

  listar(filtro?: {
    kitId?: number;
    estado?: string;
    q?: string;
  }): Observable<ComponenteRoboticaApi[]> {
    let params = new HttpParams();
    if (filtro?.kitId) params = params.set('kitId', String(filtro.kitId));
    if (filtro?.estado) params = params.set('estado', filtro.estado);
    if (filtro?.q) params = params.set('q', filtro.q);
    return this.http.get<ComponenteRoboticaApi[]>(this.baseUrl, { params });
  }

  obtener(id: number): Observable<ComponenteRoboticaApi> {
    return this.http.get<ComponenteRoboticaApi>(`${this.baseUrl}/${id}`);
  }

  crear(dto: ComponenteRoboticaCreateDto): Observable<ComponenteRoboticaApi> {
    return this.http.post<ComponenteRoboticaApi>(this.baseUrl, dto);
  }

  actualizar(id: number, dto: ComponenteRoboticaCreateDto): Observable<ComponenteRoboticaApi> {
    return this.http.put<ComponenteRoboticaApi>(`${this.baseUrl}/${id}`, dto);
  }

  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  kitsOptions(): Observable<KitOption[]> {
    return this.http.get<KitOption[]>(`${this.baseUrl}/kits/options`);
  }
}
