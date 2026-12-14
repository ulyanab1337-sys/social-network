"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginComponent = void 0;
const core_1 = require("@angular/core");
const forms_1 = require("@angular/forms"); // Для работы с формами
const router_1 = require("@angular/router");
const api_1 = require("../../services/api");
@(0, core_1.Component)({
    selector: 'app-login',
    standalone: true,
    imports: [forms_1.FormsModule, router_1.RouterLink], // Подключаем формы и ссылки
    templateUrl: './login.html',
    styleUrl: './login.css'
})
class LoginComponent {
    apiService;
    router;
    email = '';
    password = '';
    errorMessage = '';
    constructor(apiService, router) {
        this.apiService = apiService;
        this.router = router;
    }
    onLogin() {
        this.apiService.getUsers().subscribe(users => {
            const user = users.find(u => u.email === this.email && u.password === this.password);
            if (user) {
                if (user.isBlocked) {
                    this.errorMessage = 'Ваш аккаунт заблокирован администратором.';
                    return;
                }
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.router.navigate(['/feed']);
            }
            else {
                this.errorMessage = 'Неверный email или пароль';
            }
        });
    }
}
exports.LoginComponent = LoginComponent;
//# sourceMappingURL=login.js.map