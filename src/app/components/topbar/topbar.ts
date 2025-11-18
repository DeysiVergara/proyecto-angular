// src/app/components/topbar/topbar.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topbar.html',
  styleUrls: ['./topbar.css'],
})
export class TopbarComponent {
  user: User | null = null;
  private router = inject(Router);

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.auth.user$.subscribe((u) => {
      this.user = u;

      // 👇 si hay token pero no hay usuario en memoria, cárgalo
      if (!u && this.auth.token) {
        this.auth.fetchMe().subscribe(); // <- rellena user$ desde el backend
      }
    });
  }

  get initials(): string {
    if (!this.user) return '';
    const a = (this.user.nombre || '').trim().split(/\s+/)[0]?.[0] ?? '';
    const b = (this.user.apellido || '').trim().split(/\s+/)[0]?.[0] ?? '';
    return (a + b).toUpperCase();
  }

  logout() {
    this.auth.logout();
    setTimeout(() => this.router.navigate(['/login']), 50);
  }
}
