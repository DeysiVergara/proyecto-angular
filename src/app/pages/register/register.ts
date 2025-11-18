import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css'], // 👈 plural
  imports: [CommonModule, ReactiveFormsModule], // 👈 agrega HttpClientModule
})
export class RegisterComponent implements OnInit {
  showPass = false;

  strength = { label: '', level: '', percent: 0 };

  form!: FormGroup;
  private router = inject(Router);

  // 👇 Inyecta el servicio
  constructor(private fb: FormBuilder, private userService: UserService) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      name: [''],
      lastName: [''],
      web: [''],
      password: ['', Validators.required],
      role: ['subscriber', Validators.required],
    });

    this.updateStrength();
  }

  toggleShowPass() {
    this.showPass = !this.showPass;
  }

  generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 18; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
    this.form.patchValue({ password: pwd });
    this.updateStrength();
  }

  updateStrength() {
    const val: string = this.form?.value?.password || '';
    const lengthScore = Math.min(val.length / 18, 1);
    const variety =
      Number(/[a-z]/.test(val)) +
      Number(/[A-Z]/.test(val)) +
      Number(/\d/.test(val)) +
      Number(/[^A-Za-z0-9]/.test(val));
    const varietyScore = variety / 4;
    const score = Math.round((lengthScore * 0.6 + varietyScore * 0.4) * 100);

    let label = 'Débil',
      level: 'weak' | 'medium' | 'strong' = 'weak';
    if (score >= 66) {
      label = 'Fuerte';
      level = 'strong';
    } else if (score >= 40) {
      label = 'Medio';
      level = 'medium';
    }

    this.strength = { label, level, percent: Math.max(score, 10) };
  }

  onRegister() {
    if (this.form.invalid) return;

    const formValue = this.form.value;
    const usuario = {
      nombre: formValue.name,
      apellido: formValue.lastName,
      email: formValue.email,
      password: formValue.password,
      rol_id: formValue.role,
    };

    this.userService.crearUsuario(usuario).subscribe({
      next: (res) => {
        console.log('Usuario creado:', res);
        Swal.fire('Correcto', 'Usuario registrado correctamente', 'success');
        this.form.reset();
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        console.error('Error al registrar:', err);
        Swal.fire('Error', 'Ocurrió un error al registrar el usuario', 'error');
      },
    });
  }
}
