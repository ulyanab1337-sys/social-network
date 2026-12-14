"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileComponent = void 0;
const core_1 = require("@angular/core");
const common_1 = require("@angular/common");
const forms_1 = require("@angular/forms");
const router_1 = require("@angular/router");
const rxjs_1 = require("rxjs");
const api_1 = require("../../services/api");
const user_model_1 = require("../../models/user.model");
const post_model_1 = require("../../models/post.model");
const comment_model_1 = require("../../models/comment.model");
const subscription_model_1 = require("../../models/subscription.model");
@(0, core_1.Component)({
    selector: 'app-profile',
    standalone: true,
    imports: [common_1.CommonModule, router_1.RouterLink, forms_1.FormsModule],
    templateUrl: './profile.html',
    styleUrl: './profile.css'
})
class ProfileComponent {
    route;
    apiService;
    cdr;
    user = null;
    userPosts = [];
    currentUser = null;
    isOwnProfile = false;
    // Переменные для подписки
    isSubscribed = false;
    currentSubscription = null;
    // Статистика
    followersCount = 0;
    followingCount = 0;
    // Переменные для комментариев
    comments = {};
    newCommentText = {};
    expandedComments = {};
    // Переменные для редактирования профиля
    showEditModal = false;
    editName = '';
    editBio = '';
    editAvatar = '';
    availableAvatars = ['😎', '🐱', '🦊', '🐼', '👽', '🤖', '🎮', '🎨', '🚀', '🍕', '⚽', '🎸', '🌟', '🔥', '👑'];
    constructor(route, apiService, cdr) {
        this.route = route;
        this.apiService = apiService;
        this.cdr = cdr;
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
        }
    }
    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const userId = Number(params.get('id'));
            if (userId) {
                this.loadUserData(userId);
            }
        });
    }
    loadUserData(id) {
        this.user = null;
        (0, rxjs_1.forkJoin)({
            user: this.apiService.getUserById(id),
            posts: this.apiService.getPosts(),
            allComments: this.apiService.getAllComments(),
            subscriptions: this.apiService.getSubscriptions()
        }).subscribe({
            next: (result) => {
                this.user = result.user;
                this.isOwnProfile = this.currentUser?.id == id;
                // ВАЖНО: Если мы зашли в свой профиль, обновляем данные в localStorage
                if (this.isOwnProfile) {
                    this.currentUser = result.user;
                    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                }
                this.userPosts = result.posts
                    .filter(p => Number(p.userId) === id)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                this.comments = {};
                result.allComments.forEach(c => {
                    const pId = Number(c.postId);
                    if (!this.comments[pId]) {
                        this.comments[pId] = [];
                    }
                    this.comments[pId].push(c);
                });
                this.followersCount = result.subscriptions.filter(s => Number(s.followingId) === id).length;
                this.followingCount = result.subscriptions.filter(s => Number(s.followerId) === id).length;
                this.checkSubscription(id);
                this.cdr.detectChanges();
            },
            error: (err) => console.error('Ошибка загрузки:', err)
        });
    }
    // --- Логика редактирования профиля ---
    openEditModal() {
        if (!this.user)
            return;
        this.editName = this.user.name;
        this.editBio = this.user.bio || '';
        this.editAvatar = this.user.avatar;
        this.showEditModal = true;
    }
    saveProfile() {
        if (!this.user?.id || !this.currentUser)
            return;
        const updatedUserData = {
            name: this.editName,
            bio: this.editBio,
            avatar: this.editAvatar
        };
        this.apiService.updateUser(this.user.id, updatedUserData).subscribe({
            next: (updatedUser) => {
                this.user = updatedUser;
                // Обновляем данные в localStorage
                this.currentUser.name = updatedUser.name;
                this.currentUser.bio = updatedUser.bio;
                this.currentUser.avatar = updatedUser.avatar;
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                this.showEditModal = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Ошибка обновления профиля:', err);
                alert('Не удалось сохранить изменения');
            }
        });
    }
    // --- Логика подписок ---
    checkSubscription(userId) {
        if (!this.currentUser)
            return;
        this.apiService.getSubscriptions().subscribe(subs => {
            const sub = subs.find(s => Number(s.followerId) === Number(this.currentUser.id) &&
                Number(s.followingId) === Number(userId));
            if (sub) {
                this.isSubscribed = true;
                this.currentSubscription = sub;
            }
            else {
                this.isSubscribed = false;
                this.currentSubscription = null;
            }
            this.cdr.detectChanges();
        });
    }
    toggleSubscription() {
        if (!this.user?.id || !this.currentUser)
            return;
        if (this.isSubscribed && this.currentSubscription?.id) {
            this.apiService.unsubscribe(this.currentSubscription.id).subscribe(() => {
                this.isSubscribed = false;
                this.currentSubscription = null;
                // Пересчитываем статистику
                this.followersCount -= 1;
                this.cdr.detectChanges();
            });
        }
        else {
            const newSub = {
                followerId: Number(this.currentUser.id),
                followingId: Number(this.user.id)
            };
            this.apiService.subscribe(newSub).subscribe(res => {
                this.isSubscribed = true;
                this.currentSubscription = res;
                // Пересчитываем статистику
                this.followersCount += 1;
                this.cdr.detectChanges();
            });
        }
    }
    // --- Логика комментариев ---
    addComment(postId) {
        const text = this.newCommentText[postId];
        if (!text || !text.trim() || !this.currentUser)
            return;
        const newComment = {
            postId: Number(postId),
            authorName: this.currentUser.name,
            text: text,
            date: new Date().toISOString()
        };
        this.apiService.createComment(newComment).subscribe(() => {
            this.newCommentText[postId] = '';
            this.apiService.getCommentsByPostId(postId).subscribe(data => {
                this.comments[postId] = data;
                this.cdr.detectChanges();
            });
        });
    }
    toggleComments(postId) {
        this.expandedComments[postId] = !this.expandedComments[postId];
    }
    // --- Логика лайков ---
    likePost(post) {
        if (!post.id || !this.currentUser)
            return;
        const storageKey = `liked_${post.id}`;
        const hasLiked = localStorage.getItem(storageKey) === 'true';
        if (hasLiked) {
            post.likes -= 1;
            localStorage.removeItem(storageKey);
        }
        else {
            post.likes += 1;
            localStorage.setItem(storageKey, 'true');
        }
        this.apiService.updatePostLikes(post).subscribe({
            error: (err) => {
                console.error('Ошибка лайка:', err);
                if (hasLiked) {
                    post.likes += 1;
                    localStorage.setItem(storageKey, 'true');
                }
                else {
                    post.likes -= 1;
                    localStorage.removeItem(storageKey);
                }
            }
        });
    }
    isLiked(postId) {
        if (!postId)
            return false;
        return localStorage.getItem(`liked_${postId}`) === 'true';
    }
}
exports.ProfileComponent = ProfileComponent;
//# sourceMappingURL=profile.js.map