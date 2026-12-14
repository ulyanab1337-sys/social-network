"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminComponent = void 0;
const core_1 = require("@angular/core");
const common_1 = require("@angular/common");
const forms_1 = require("@angular/forms");
const router_1 = require("@angular/router");
const api_1 = require("../../services/api");
const user_model_1 = require("../../models/user.model");
const post_model_1 = require("../../models/post.model");
@(0, core_1.Component)({
    selector: 'app-admin',
    standalone: true,
    imports: [common_1.CommonModule, router_1.RouterLink, forms_1.FormsModule],
    templateUrl: './admin.html',
    styleUrl: './admin.css'
})
class AdminComponent {
    apiService;
    cdr;
    users = [];
    posts = [];
    stats = { usersCount: 0, postsCount: 0 };
    // Переменные для модального окна смены роли
    showRoleModal = false;
    selectedUser = null;
    selectedRole = 'user';
    // Переменные для модального окна подтверждения
    showConfirmModal = false;
    confirmMessage = '';
    confirmAction = null;
    constructor(apiService, cdr) {
        this.apiService = apiService;
        this.cdr = cdr;
    }
    ngOnInit() {
        this.loadUsers();
        this.loadPosts();
    }
    loadUsers() {
        this.apiService.getUsers().subscribe(data => {
            this.users = data;
            this.stats.usersCount = data.length;
            this.cdr.detectChanges();
        });
    }
    loadPosts() {
        this.apiService.getPosts().subscribe(data => {
            this.posts = data;
            this.stats.postsCount = data.length;
            this.cdr.detectChanges();
        });
    }
    // --- Универсальное модальное окно ---
    openConfirm(message, action) {
        this.confirmMessage = message;
        this.confirmAction = action;
        this.showConfirmModal = true;
    }
    // --- Работа с постами ---
    deletePost(id) {
        if (!id)
            return;
        this.openConfirm('Вы уверены, что хотите удалить этот пост?', () => {
            this.apiService.deletePost(id).subscribe(() => this.loadPosts());
        });
    }
    // --- Работа с пользователями ---
    openRoleModal(user) {
        this.selectedUser = user;
        this.selectedRole = user.role;
        this.showRoleModal = true;
    }
    saveRole() {
        if (!this.selectedUser?.id)
            return;
        this.apiService.updateUser(this.selectedUser.id, { role: this.selectedRole }).subscribe(() => {
            this.showRoleModal = false;
            this.loadUsers();
        });
    }
    toggleBlock(user) {
        if (!user.id)
            return;
        const newStatus = !user.isBlocked;
        const actionText = newStatus ? 'заблокировать' : 'разблокировать';
        this.openConfirm(`Вы уверены, что хотите ${actionText} пользователя ${user.name}?`, () => {
            this.apiService.updateUser(user.id, { isBlocked: newStatus }).subscribe(() => {
                this.loadUsers();
            });
        });
    }
    deleteUser(id) {
        if (!id)
            return;
        this.openConfirm('Вы уверены, что хотите НАВСЕГДА удалить этого пользователя?', () => {
            this.apiService.deleteUser(id).subscribe(() => {
                this.loadUsers();
            });
        });
    }
}
exports.AdminComponent = AdminComponent;
//# sourceMappingURL=admin.js.map