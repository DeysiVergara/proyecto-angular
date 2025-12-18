import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProveedorApi {
  id: number;
  nombreEmpresa: string;
  ruc: string;
  rubro?: string | null;
  telefono?: string | null;
  correo?: string | null;
  direccion?: string | null;
  contacto?: string | null;
  productos?: string | null;
  frecuenciaCompra?: string | null;
  comentarios?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProveedorCreateDto {
  nombreEmpresa: string;
  ruc: string;
  rubro?: string | null;
  telefono?: string | null;
  correo?: string | null;
  direccion?: string | null;
  contacto?: string | null;
  productos?: string | null;
  frecuenciaCompra?: string | null;
  comentarios?: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  private api = 'http://localhost:3000/api/proveedores';

  constructor(private http: HttpClient) {}

  listar(q?: string): Observable<ProveedorApi[]> {
    let params = new HttpParams();
    if (q?.trim()) params = params.set('q', q.trim());
    return this.http.get<ProveedorApi[]>(this.api, { params });
  }

  obtener(id: number): Observable<ProveedorApi> {
    return this.http.get<ProveedorApi>(`${this.api}/${id}`);
  }

  crear(dto: ProveedorCreateDto): Observable<ProveedorApi> {
    return this.http.post<ProveedorApi>(this.api, dto);
  }

  actualizar(id: number, dto: ProveedorCreateDto): Observable<ProveedorApi> {
    return this.http.put<ProveedorApi>(`${this.api}/${id}`, dto);
  }

  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }

  options(): Observable<Array<{ id: number; nombre: string }>> {
    return this.http.get<Array<{ id: number; nombre: string }>>(`${this.api}/options`);
  }
}
