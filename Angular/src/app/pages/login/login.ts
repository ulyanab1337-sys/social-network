import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onLogin() {
    this.errorMessage = '';
    this.cdr.detectChanges();

    if (!this.email || !this.password) {
      this.errorMessage = 'Заполните все поля';
      this.cdr.detectChanges();
      return;
    }

    this.apiService.login(this.email, this.password).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
        this.router.navigate(['/feed']);
      },
      error: (err) => {
        console.error('Ошибка входа:', err);

        if (err.status === 404) {
          this.errorMessage = 'Пользователь с таким email не зарегистрирован.';
        } else if (err.status === 401) {
          // Проверяем, не про блокировку ли это
          const serverMessage = err.error?.message || '';
          if (serverMessage.includes('заблокирован')) {
            this.errorMessage = 'Ваш аккаунт заблокирован администратором.';
          } else {
            this.errorMessage = 'Неверный пароль. Попробуйте снова.';
          }
        } else {
          this.errorMessage = 'Ошибка входа. Попробуйте позже.';
        }

        this.cdr.detectChanges();
      }
    });
  }
}
