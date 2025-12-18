import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProveedorApi {
  id: number;
  nombre: string;
}

export interface InsumoApi {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string | null;

  cantidadActual: number;
  unidad: string;
  stockMinimo: number;

  estado: 'Activo' | 'Inactivo' | 'Agotado';

  proveedorId: number | null;
  proveedorNombre: string | null;

  costoUnitario: number | null;

  fechaIngreso: string; // YYYY-MM-DD
  fechaActualizacion: string; // timestamp (o string)
}

export type InsumoCreateDto = Omit<InsumoApi, 'id' | 'proveedorNombre' | 'fechaActualizacion'>;

@Injectable({ providedIn: 'root' })
export class InsumosService {
  private api = 'http://localhost:3000/api/registro-insumos';

  constructor(private http: HttpClient) {}

  // GET /api/insumos?categoria=&estado=&q=
  listar(params?: { categoria?: string; estado?: string; q?: string }): Observable<InsumoApi[]> {
    let httpParams = new HttpParams();

    if (params?.categoria) httpParams = httpParams.set('categoria', params.categoria);
    if (params?.estado) httpParams = httpParams.set('estado', params.estado);
    if (params?.q) httpParams = httpParams.set('q', params.q);

    return this.http.get<InsumoApi[]>(this.api, { params: httpParams });
  }

  // GET /api/insumos/:id
  obtener(id: number): Observable<InsumoApi> {
    return this.http.get<InsumoApi>(`${this.api}/${id}`);
  }

  // POST /api/insumos
  crear(dto: InsumoCreateDto): Observable<InsumoApi> {
    return this.http.post<InsumoApi>(this.api, dto);
  }

  // PUT /api/insumos/:id
  actualizar(id: number, dto: InsumoCreateDto): Observable<InsumoApi> {
    return this.http.put<InsumoApi>(`${this.api}/${id}`, dto);
  }

  // DELETE /api/insumos/:id
  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
}
