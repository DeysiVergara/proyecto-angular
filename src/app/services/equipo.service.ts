import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EquipoApi, EquipoCreateDto } from '../shared/models/equipo.model';

@Injectable({ providedIn: 'root' })
export class EquipoService {
  private api = 'http://localhost:3000/api/equipos';

  constructor(private http: HttpClient) {}

  getEquipos(): Observable<EquipoApi[]> {
    return this.http.get<EquipoApi[]>(this.api);
  }

  getEquiposPorTipo(tipo: string) {
    return this.http.get<EquipoApi[]>(`${this.api}?tipo=${encodeURIComponent(tipo)}`);
  }

  getEquipo(id: number) {
    return this.http.get<EquipoApi>(`${this.api}/${id}`);
  }

  getSiguienteCodigo(tipo: string) {
    return this.http.get<{ codigo: string }>(
      `${this.api}/next-codigo?tipo=${encodeURIComponent(tipo)}`
    );
  }

  eliminarEquipo(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  crearEquipo(dto: EquipoCreateDto): Observable<EquipoApi> {
    return this.http.post<EquipoApi>(this.api, dto);
  }

  actualizarEquipo(id: number, dto: EquipoCreateDto): Observable<EquipoApi> {
    return this.http.put<EquipoApi>(`${this.api}/${id}`, dto);
  }
}
