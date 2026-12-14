"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiService = void 0;
const core_1 = require("@angular/core");
const http_1 = require("@angular/common/http");
const rxjs_1 = require("rxjs");
const user_model_1 = require("../models/user.model");
const post_model_1 = require("../models/post.model");
const comment_model_1 = require("../models/comment.model");
const subscription_model_1 = require("../models/subscription.model");
@(0, core_1.Injectable)({
    providedIn: 'root'
})
class ApiService {
    http;
    apiUrl = 'http://localhost:3000';
    constructor(http) {
        this.http = http;
    }
    // --- Пользователи ---
    getUsers() {
        return this.http.get(`${this.apiUrl}/users`);
    }
    getUserById(id) {
        return this.http.get(`${this.apiUrl}/users/${id}`);
    }
    createUser(user) {
        return this.http.post(`${this.apiUrl}/users`, user);
    }
    updateUser(id, user) {
        return this.http.patch(`${this.apiUrl}/users/${id}`, user);
    }
    deleteUser(id) {
        return this.http.delete(`${this.apiUrl}/users/${id}`);
    }
    // --- Посты ---
    getPosts() {
        return this.http.get(`${this.apiUrl}/posts`);
    }
    createPost(post) {
        return this.http.post(`${this.apiUrl}/posts`, post);
    }
    updatePostLikes(post) {
        return this.http.put(`${this.apiUrl}/posts/${post.id}`, post);
    }
    deletePost(id) {
        return this.http.delete(`${this.apiUrl}/posts/${id}`);
    }
    // --- Комментарии ---
    getCommentsByPostId(postId) {
        return this.http.get(`${this.apiUrl}/comments?postId=${postId}`);
    }
    getAllComments() {
        return this.http.get(`${this.apiUrl}/comments`);
    }
    createComment(comment) {
        return this.http.post(`${this.apiUrl}/comments`, comment);
    }
    // --- Подписки ---
    getSubscriptions() {
        return this.http.get(`${this.apiUrl}/subscriptions`);
    }
    subscribe(sub) {
        return this.http.post(`${this.apiUrl}/subscriptions`, sub);
    }
    unsubscribe(id) {
        return this.http.delete(`${this.apiUrl}/subscriptions/${id}`);
    }
}
exports.ApiService = ApiService;
//# sourceMappingURL=api.js.map