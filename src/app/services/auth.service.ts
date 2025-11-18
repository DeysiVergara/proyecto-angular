import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject, catchError, of } from 'rxjs';

interface LoginResponse {
  token: string;
  user: { id: string; nombre: string; email: string; role: string };
}

export interface User {
  id: string;
  nombre: string;
  apellido?: string;
  email: string;
  role?: string;
  avatarUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = 'http://localhost:3000/api/auth';
  private _user$ = new BehaviorSubject<User | null>(null);
  user$ = this._user$.asObservable();

  constructor(private http: HttpClient) {
    // Compatibilidad: si guardaste el user en localStorage, restáuralo
    const raw = localStorage.getItem('user');
    if (raw) this._user$.next(JSON.parse(raw));
  }

  /** ---- mantengo tu función tal cual ---- */
  setUser(user: User | null) {
    this._user$.next(user);
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }

  /** Login: guarda token y usa setUser para el usuario */
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api}/login`, { email, password }).pipe(
      tap((res) => {
        localStorage.setItem('token', res.token);
        this.setUser(res.user); //
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    this.setUser(null);
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn() {
    return !!this.token;
  }

  /** Carga el usuario actual desde el backend usando el token */
  fetchMe() {
    return this.http.get<User>(`${this.api}/me`).pipe(
      tap((u) => this.setUser(u)), // 👈 usa setUser
      catchError((err) => {
        console.warn('No se pudo restaurar sesión:', err);
        this.logout();
        return of(null);
      })
    );
  }

  /** Intenta restaurar sesión al iniciar la app */
  restore() {
    if (!this.token) return;
    this.fetchMe().subscribe(); // 👈 dispara la carga del usuario
  }
}
