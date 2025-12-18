import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KitRoboticaApi, KitRoboticaCreateDto } from '../shared/models/kit-robotica.model';

@Injectable({ providedIn: 'root' })
export class KitRoboticaService {
  private api = 'http://localhost:3000/api/kits-robotica';

  constructor(private http: HttpClient) {}

  listar(): Observable<KitRoboticaApi[]> {
    return this.http.get<KitRoboticaApi[]>(this.api);
  }

  obtener(id: number): Observable<KitRoboticaApi> {
    return this.http.get<KitRoboticaApi>(`${this.api}/${id}`);
  }

  crear(dto: KitRoboticaCreateDto): Observable<KitRoboticaApi> {
    return this.http.post<KitRoboticaApi>(this.api, dto);
  }

  actualizar(id: number, dto: KitRoboticaCreateDto): Observable<KitRoboticaApi> {
    return this.http.put<KitRoboticaApi>(`${this.api}/${id}`, dto);
  }

  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
}
