// login.component.ts (standalone)
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  standalone: true,
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'], // 👈 plural
  imports: [CommonModule, ReactiveFormsModule],
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  private router = inject(Router);

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }
  constructor(private fb: FormBuilder, private auth: AuthService) {}
  onLogin() {
    console.log(this.form.value, this.form.invalid);

    if (this.form.invalid) return;
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token);
        this.auth.setUser(res.user);
        this.router.navigateByUrl('/equipos');
      },
      error: (err) =>
        Swal.fire('Error', `${err.error?.error || 'Credenciales inválidas'}`, 'error'),
    });
  }
}
