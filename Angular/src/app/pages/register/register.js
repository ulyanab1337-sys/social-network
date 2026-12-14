"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterComponent = void 0;
const core_1 = require("@angular/core");
const forms_1 = require("@angular/forms");
const router_1 = require("@angular/router");
const api_1 = require("../../services/api");
const user_model_1 = require("../../models/user.model");
@(0, core_1.Component)({
    selector: 'app-register',
    standalone: true,
    imports: [forms_1.FormsModule, router_1.RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
class RegisterComponent {
    apiService;
    router;
    name = '';
    email = '';
    password = '';
    errorMessage = '';
    avatar = '👤';
    availableAvatars = ['😎', '🐱', '🦊', '🐼', '👽', '🤖', '🎮', '🎨', '🚀', '🍕', '⚽', '🎸', '🌟', '🔥', '👑'];
    constructor(apiService, router) {
        this.apiService = apiService;
        this.router = router;
    }
    onRegister() {
        // 1. Проверяем, заполнены ли все поля
        if (!this.email || !this.password || !this.name) {
            this.errorMessage = 'Заполните все поля';
            return;
        }
        this.errorMessage = ''; // Очищаем старые ошибки
        // 2. Запрашиваем всех пользователей, чтобы проверить, есть ли такой email
        this.apiService.getUsers().subscribe({
            next: (users) => {
                const userExists = users.find(u => u.email.toLowerCase() === this.email.toLowerCase());
                if (userExists) {
                    this.errorMessage = 'Пользователь с таким email уже зарегистрирован!';
                }
                else {
                    // Вычисляем следующий ID для пользователя
                    const maxId = users.length > 0 ? Math.max(...users.map(u => Number(u.id) || 0)) : 0;
                    const newUser = {
                        id: maxId + 1, // Принудительно задаем числовой ID!
                        email: this.email,
                        password: this.password,
                        name: this.name,
                        role: 'user',
                        avatar: this.avatar
                    };
                    this.apiService.createUser(newUser).subscribe({
                        next: (createdUser) => {
                            localStorage.setItem('currentUser', JSON.stringify(createdUser));
                            this.apiService.subscribe({ followerId: createdUser.id, followingId: 1 }).subscribe(() => {
                                this.router.navigate(['/feed']);
                            });
                        },
                        error: () => {
                            this.errorMessage = 'Ошибка при регистрации. Попробуйте позже.';
                        }
                    });
                }
            },
            error: () => {
                this.errorMessage = 'Ошибка соединения с сервером. Проверьте, запущен ли json-server.';
            }
        });
    }
}
exports.RegisterComponent = RegisterComponent;
//# sourceMappingURL=register.js.map