import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Categoria {
  id?: number;
  nombre: string;
  descripcion?: string;
  tipo?: 'EQUIPO' | 'PERIFERICO' | 'INSUMO' | string;
}

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private base = `${environment.apiBase}/categorias`;

  constructor(private http: HttpClient) {}

  crear(data: Categoria): Observable<Categoria> {
    return this.http.post<Categoria>(this.base, data);
  }

  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.base);
  }
}
