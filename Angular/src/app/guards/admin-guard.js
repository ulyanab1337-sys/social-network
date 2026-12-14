"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminGuard = void 0;
const core_1 = require("@angular/core");
const router_1 = require("@angular/router");
@(0, core_1.Injectable)({
    providedIn: 'root'
})
class adminGuard {
    router;
    constructor(router) {
        this.router = router;
    }
    canActivate() {
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.role === 'admin') {
                return true; // Пускаем
            }
        }
        // Если не админ — кидаем в ленту
        this.router.navigate(['/feed']);
        return false;
    }
}
exports.adminGuard = adminGuard;
//# sourceMappingURL=admin-guard.js.map