import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SolicitudCompraApi {
  id: number;
  nombreInsumo: string;
  cantidad: number;
  tipoInsumo: string;
  motivo: string;
  fechaSolicitud: string; // YYYY-MM-DD
  prioridad: 'Alta' | 'Media' | 'Baja';
  solicitadoPor: string;
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado';
  observaciones: string | null;
  fechaAprobacion: string | null; // YYYY-MM-DD | null
  createdAt?: string;
  updatedAt?: string;
}

export type SolicitudCompraCreateDto = Omit<SolicitudCompraApi, 'id' | 'createdAt' | 'updatedAt'>;

@Injectable({ providedIn: 'root' })
export class SolicitudCompraService {
  private api = 'http://localhost:3000/api/solicitudes-compra';

  constructor(private http: HttpClient) {}

  listar(params?: {
    estado?: string;
    prioridad?: string;
    q?: string;
  }): Observable<SolicitudCompraApi[]> {
    const qs = new URLSearchParams();
    if (params?.estado) qs.set('estado', params.estado);
    if (params?.prioridad) qs.set('prioridad', params.prioridad);
    if (params?.q) qs.set('q', params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.http.get<SolicitudCompraApi[]>(`${this.api}${suffix}`);
  }

  obtener(id: number): Observable<SolicitudCompraApi> {
    return this.http.get<SolicitudCompraApi>(`${this.api}/${id}`);
  }

  crear(dto: SolicitudCompraCreateDto): Observable<SolicitudCompraApi> {
    return this.http.post<SolicitudCompraApi>(this.api, dto);
  }

  actualizar(id: number, dto: SolicitudCompraCreateDto): Observable<SolicitudCompraApi> {
    return this.http.put<SolicitudCompraApi>(`${this.api}/${id}`, dto);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`);
  }
}
