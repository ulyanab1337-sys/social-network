import { Component, ChangeDetectorRef } from '@angular/core'; // <-- Добавили ChangeDetectorRef
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  errorMessage = '';

  avatar = '👤';
  availableAvatars: string[] = ['😎', '🐱', '🦊', '🐼', '👽', '🤖', '🎮', '🎨', '🚀', '🍕', '⚽', '🎸', '🌟', '🔥', '👑'];

  constructor(
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef // <-- Внедряем
  ) {}

  onRegister() {
    // Проверяем только email и пароль
    if (!this.email || !this.password) {
      this.errorMessage = 'Заполните email и пароль';
      this.cdr.detectChanges();
      return;
    }

    this.errorMessage = ''; // Очищаем старые ошибки
    this.cdr.detectChanges();

    // Формируем пользователя (имя можно взять из email, если не введено)
    const newUser: User = {
      email: this.email,
      password: this.password,
      name: this.name || this.email.split('@')[0], // Если имя пустое, берем часть email
      role: 'user',
      avatar: this.avatar
    };

    this.apiService.createUser(newUser).subscribe({
      next: (createdUser) => {
        localStorage.setItem('currentUser', JSON.stringify(createdUser));
        this.apiService.subscribe({ followerId: createdUser.id!, followingId: 1 }).subscribe(() => {
          this.router.navigate(['/feed']);
        });
      },
      error: (err) => {
        console.error('Ошибка регистрации:', err);

        // Бэкенд возвращает текст ошибки в err.error.message
        const serverMessage = err.error?.message || '';

        if (serverMessage.includes('заблокирован')) {
          this.errorMessage = 'Этот аккаунт заблокирован администратором. Восстановление невозможно.';
        } else if (err.status === 401 || err.status === 409) {
          this.errorMessage = 'Пользователь с таким email уже зарегистрирован';
        } else {
          this.errorMessage = 'Ошибка при регистрации. Попробуйте позже.';
        }

        this.cdr.detectChanges();
      }
    });
  }
}
