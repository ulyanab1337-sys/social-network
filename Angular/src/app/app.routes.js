"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const router_1 = require("@angular/router");
const login_1 = require("./pages/login/login");
const register_1 = require("./pages/register/register");
const feed_1 = require("./pages/feed/feed");
const profile_1 = require("./pages/profile/profile");
const admin_1 = require("./pages/admin/admin"); // <-- Добавили
const admin_guard_1 = require("./guards/admin-guard"); // <-- Добавили
exports.routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: login_1.LoginComponent },
    { path: 'register', component: register_1.RegisterComponent },
    { path: 'feed', component: feed_1.FeedComponent },
    {
        path: 'admin',
        component: admin_1.AdminComponent,
        canActivate: [admin_guard_1.adminGuard] // <-- Защита!
    },
    { path: 'profile/:id', component: profile_1.ProfileComponent },
    { path: '**', redirectTo: 'login' }
];
//# sourceMappingURL=app.routes.js.map