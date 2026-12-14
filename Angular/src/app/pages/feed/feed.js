"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedComponent = void 0;
const core_1 = require("@angular/core");
const common_1 = require("@angular/common");
const forms_1 = require("@angular/forms");
const router_1 = require("@angular/router");
const api_1 = require("../../services/api");
const post_model_1 = require("../../models/post.model");
const comment_model_1 = require("../../models/comment.model");
const subscription_model_1 = require("../../models/subscription.model");
@(0, core_1.Component)({
    selector: 'app-feed',
    standalone: true,
    imports: [common_1.CommonModule, forms_1.FormsModule, router_1.RouterLink],
    templateUrl: './feed.html',
    styleUrl: './feed.css'
})
class FeedComponent {
    apiService;
    cdr;
    subscribedPosts = [];
    recommendedPosts = [];
    newPostText = '';
    currentUser = null;
    comments = {};
    newCommentText = {};
    mySubscriptions = [];
    allSubscriptions = [];
    localLikes = {};
    expandedComments = {};
    allUsers = []; // Храним всех пользователей для аватарок
    constructor(apiService, cdr) {
        this.apiService = apiService;
        this.cdr = cdr;
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
        }
    }
    ngOnInit() {
        this.loadAllData();
    }
    loadAllData() {
        if (!this.currentUser)
            return;
        // 1. Загружаем всех пользователей (для аватарок)
        this.apiService.getUsers().subscribe(users => {
            this.allUsers = users;
            // 2. Загружаем подписки
            this.apiService.getSubscriptions().subscribe(subs => {
                this.allSubscriptions = subs;
                this.mySubscriptions = subs
                    .filter(s => Number(s.followerId) === Number(this.currentUser.id))
                    .map(s => Number(s.followingId));
                // 3. Загружаем посты
                this.loadPosts();
            });
        });
    }
    loadPosts() {
        this.apiService.getPosts().subscribe(allPosts => {
            const sortedPosts = allPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            this.subscribedPosts = sortedPosts.filter(post => this.mySubscriptions.includes(Number(post.userId)) ||
                Number(post.userId) === Number(this.currentUser.id));
            this.recommendedPosts = sortedPosts.filter(post => !this.mySubscriptions.includes(Number(post.userId)) &&
                Number(post.userId) !== Number(this.currentUser.id));
            const allPostsCombined = [...this.subscribedPosts, ...this.recommendedPosts];
            allPostsCombined.forEach(post => {
                if (post.id) {
                    this.loadComments(post.id);
                }
            });
            this.cdr.detectChanges();
        });
    }
    // Вспомогательные методы для аватарок
    getAvatar(userId) {
        const user = this.allUsers.find(u => Number(u.id) === Number(userId));
        return user ? user.avatar : '👤';
    }
    isAvatarImage(avatar) {
        return avatar ? avatar.startsWith('http') : false;
    }
    loadComments(postId) {
        this.apiService.getCommentsByPostId(postId).subscribe(data => {
            this.comments[postId] = data;
            this.cdr.detectChanges();
        });
    }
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
            this.loadComments(postId);
        });
    }
    toggleComments(postId) {
        this.expandedComments[postId] = !this.expandedComments[postId];
    }
    isSubscribed(userId) {
        return this.mySubscriptions.includes(Number(userId));
    }
    toggleSubscribe(authorId) {
        if (Number(authorId) === Number(this.currentUser.id))
            return;
        if (this.isSubscribed(authorId)) {
            const sub = this.allSubscriptions.find(s => Number(s.followerId) === Number(this.currentUser.id) && Number(s.followingId) === Number(authorId));
            if (sub && sub.id) {
                this.apiService.unsubscribe(sub.id).subscribe(() => this.loadAllData());
            }
        }
        else {
            const newSub = { followerId: Number(this.currentUser.id), followingId: Number(authorId) };
            this.apiService.subscribe(newSub).subscribe(() => this.loadAllData());
        }
    }
    onAddPost() {
        if (!this.newPostText.trim() || !this.currentUser)
            return;
        // Вычисляем следующий ID: берем максимальный существующий и прибавляем 1
        const allPosts = [...this.subscribedPosts, ...this.recommendedPosts];
        const maxId = allPosts.length > 0 ? Math.max(...allPosts.map(p => Number(p.id) || 0)) : 0;
        const newPost = {
            id: maxId + 1, // Принудительно задаем числовой ID!
            userId: this.currentUser.id,
            authorName: this.currentUser.name,
            text: this.newPostText,
            date: new Date().toISOString(),
            likes: 0,
            likedBy: []
        };
        this.apiService.createPost(newPost).subscribe(() => {
            this.newPostText = '';
            this.loadPosts();
        });
    }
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
            next: () => this.cdr.detectChanges(),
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
    deletePost(id) {
        if (!id)
            return;
        const postToDelete = [...this.subscribedPosts, ...this.recommendedPosts].find(p => p.id === id);
        if (!postToDelete)
            return;
        const isAuthor = this.currentUser && String(this.currentUser.id) === String(postToDelete.userId);
        const isAdmin = this.currentUser && this.currentUser.role === 'admin';
        if (!isAuthor && !isAdmin) {
            alert('Вы не можете удалить этот пост, так как вы не его автор!');
            return;
        }
        if (confirm('Вы уверены, что хотите удалить этот пост?')) {
            this.apiService.deletePost(id).subscribe(() => this.loadPosts());
        }
    }
    goToAdmin() {
        window.location.href = '/admin';
    }
    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = '/login';
    }
}
exports.FeedComponent = FeedComponent;
//# sourceMappingURL=feed.js.map