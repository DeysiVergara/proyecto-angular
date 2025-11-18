import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Usuario {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rol_id: number | string; // 1/2 o 'admin'/'user' según manejes
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private base = `${environment.apiBase}/usuarios`; // 👈 tu backend Node

  constructor(private http: HttpClient) {}

  crearUsuario(usuario: Usuario): Observable<any> {
    return this.http.post(this.base, usuario);
  }

  obtenerUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.base);
  }

  // eliminarUsuario(id: string): Observable<any> {
  //   return this.http.delete(`${this.base}/${id}`);
  // }

  // actualizarUsuario(id: string, data: Partial<Usuario>): Observable<any> {
  //   return this.http.put(`${this.base}/${id}`, data);
  // }
}
