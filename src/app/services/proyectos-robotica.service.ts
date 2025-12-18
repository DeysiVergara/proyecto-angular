import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type ProyectoEstado = 'En Curso' | 'Incompleto' | 'Finalizado';

export interface KitRoboticaOption {
  id: number;
  codigo: string;
  nombre: string;
  estado: 'Operativa' | 'Incompleto' | string;
}

export interface ProyectoRoboticaApi {
  id: number;

  kitId: number;
  codigoKit: string;
  nombreKit: string;
  estadoKit: string;

  nombreProyecto: string;
  responsable: string;

  fechaInicio: string; // "YYYY-MM-DD"
  fechaFin: string | null; // "YYYY-MM-DD" | null

  estado: ProyectoEstado;
  descripcion: string | null;
}

export interface ProyectoRoboticaCreateDto {
  kitId: number;
  nombreProyecto: string;
  responsable: string;
  fechaInicio: string;
  fechaFin?: string | null;
  estado: ProyectoEstado;
  descripcion?: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProyectosRoboticaService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api/proyectos-robotica';

  listar(filtro?: {
    kitId?: number;
    estado?: string;
    q?: string;
  }): Observable<ProyectoRoboticaApi[]> {
    let params = new HttpParams();
    if (filtro?.kitId) params = params.set('kitId', String(filtro.kitId));
    if (filtro?.estado) params = params.set('estado', filtro.estado);
    if (filtro?.q) params = params.set('q', filtro.q);

    return this.http.get<ProyectoRoboticaApi[]>(this.baseUrl, { params });
  }

  obtener(id: number): Observable<ProyectoRoboticaApi> {
    return this.http.get<ProyectoRoboticaApi>(`${this.baseUrl}/${id}`);
  }

  crear(dto: ProyectoRoboticaCreateDto): Observable<ProyectoRoboticaApi> {
    return this.http.post<ProyectoRoboticaApi>(this.baseUrl, dto);
  }

  actualizar(id: number, dto: ProyectoRoboticaCreateDto): Observable<ProyectoRoboticaApi> {
    return this.http.put<ProyectoRoboticaApi>(`${this.baseUrl}/${id}`, dto);
  }

  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  kitsOptions(): Observable<KitRoboticaOption[]> {
    return this.http.get<KitRoboticaOption[]>(`${this.baseUrl}/kits/options`);
  }
}
