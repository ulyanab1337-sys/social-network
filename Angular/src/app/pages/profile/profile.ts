import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
import { Comment as UserComment } from '../../models/comment.model';
import { Subscription } from '../../models/subscription.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userPosts: Post[] = [];
  currentUser: any = null;
  isOwnProfile = false;

  followersCount = 0;
  followingCount = 0;

  isSubscribed = false;
  currentSubscription: Subscription | null = null;

  comments: { [postId: number]: UserComment[] } = {};
  newCommentText: { [postId: number]: string } = {};
  expandedComments: { [postId: number]: boolean } = {};

  // Редактирование профиля
  showEditModal = false;
  editName = '';
  editBio = '';
  editAvatar = '';
  availableAvatars: string[] = ['😎', '🐱', '🦊', '🐼', '👽', '🤖', '🎮', '🎨', '🚀', '🍕', '⚽', '🎸', '🌟', '🔥', '👑'];

  // Смена пароля (НОВЫЕ ПЕРЕМЕННЫЕ)
  showPasswordModal = false;
  oldPassword = '';
  newPassword = '';
  passwordError = '';

  // Удаление поста
  showDeleteModal = false;
  postToDeleteId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) this.currentUser = JSON.parse(userStr);
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const userId = Number(params.get('id'));
      if (userId) this.loadUserData(userId);
    });
  }

  loadUserData(id: number) {
    this.user = null;
    forkJoin({
      user: this.apiService.getUserById(id),
      posts: this.apiService.getPosts(),
      allComments: this.apiService.getAllComments(),
      subscriptions: this.apiService.getSubscriptions()
    }).subscribe({
      next: (result) => {
        this.user = result.user;
        this.isOwnProfile = this.currentUser?.id == id;

        const posts = result.posts || [];
        this.userPosts = posts
          .filter(p => Number(p.userId) === id)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        this.comments = {};
        const allComments = result.allComments || [];
        allComments.forEach(c => {
          const pId = Number(c.postId);
          if (!this.comments[pId]) this.comments[pId] = [];
          this.comments[pId].push(c);
        });

        const subs = result.subscriptions || [];
        this.followersCount = subs.filter(s => Number(s.followingId) === id).length;
        this.followingCount = subs.filter(s => Number(s.followerId) === id).length;

        this.checkSubscription(id);
        this.cdr.detectChanges();
      },
      error: (err) => { console.error(err); this.user = null; }
    });
  }

  // --- РЕДАКТИРОВАНИЕ ПРОФИЛЯ ---
  openEditModal() {
    if (!this.user) return;
    this.editName = this.user.name;
    this.editBio = this.user.bio || '';
    this.editAvatar = this.user.avatar;
    this.showEditModal = true;
  }

  saveProfile() {
    if (!this.user?.id || !this.currentUser) return;
    this.apiService.updateUser(this.user.id, { name: this.editName, bio: this.editBio, avatar: this.editAvatar }).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.currentUser.name = updatedUser.name;
        this.currentUser.bio = updatedUser.bio;
        this.currentUser.avatar = updatedUser.avatar;
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.showEditModal = false;
        this.cdr.detectChanges();
      },
      error: () => alert('Не удалось сохранить изменения')
    });
  }

  // --- СМЕНА ПАРОЛЯ (НОВЫЕ МЕТОДЫ) ---
  openPasswordModal() {
    this.showPasswordModal = true;
    this.oldPassword = '';
    this.newPassword = '';
    this.passwordError = '';
  }

  changePassword() {
    if (!this.user?.id || !this.currentUser) return;
    if (this.oldPassword !== this.currentUser.password) {
      this.passwordError = 'Старый пароль неверен';
      return;
    }
    if (!this.newPassword || this.newPassword.length < 4) {
      this.passwordError = 'Новый пароль слишком короткий';
      return;
    }

    this.apiService.updateUser(this.user.id, { password: this.newPassword }).subscribe({
      next: (updatedUser) => {
        this.currentUser.password = updatedUser.password;
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.showPasswordModal = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.passwordError = 'Ошибка при смене пароля';
      }
    });
  }

  // --- ПОДПИСКИ ---
  checkSubscription(userId: number) {
    if (!this.currentUser) return;
    this.apiService.getSubscriptions().subscribe(subs => {
      const sub = subs.find(s =>
        Number(s.followerId) === Number(this.currentUser.id) &&
        Number(s.followingId) === Number(userId)
      );
      if (sub) { this.isSubscribed = true; this.currentSubscription = sub; }
      else { this.isSubscribed = false; this.currentSubscription = null; }
      this.cdr.detectChanges();
    });
  }

  toggleSubscription() {
    if (!this.user?.id || !this.currentUser) return;
    if (this.isSubscribed && this.currentSubscription?.id) {
      this.apiService.unsubscribe(Number(this.currentSubscription.id)).subscribe(() => {
        this.isSubscribed = false; this.currentSubscription = null; this.followersCount -= 1; this.cdr.detectChanges();
      });
    } else {
      const newSub: Subscription = { followerId: Number(this.currentUser.id), followingId: Number(this.user.id) };
      this.apiService.subscribe(newSub).subscribe(res => {
        this.isSubscribed = true; this.currentSubscription = res; this.followersCount += 1; this.cdr.detectChanges();
      });
    }
  }

  // --- КОММЕНТАРИИ ---
  addComment(postId: number) {
    const text = this.newCommentText[postId];
    if (!text || !text.trim() || !this.currentUser) return;
    const newComment: UserComment = {
      postId: Number(postId),
      authorName: this.currentUser.name,
      text,
      date: new Date().toISOString(),
      userId: Number(this.currentUser.id) // <-- ДОБАВИТЬ ЭТО
    };
    this.apiService.createComment(newComment).subscribe({
      next: () => {
        this.newCommentText[postId] = '';
        this.apiService.getCommentsByPostId(postId).subscribe(data => {
          this.comments[postId] = data;
          this.cdr.detectChanges();
        });
      }
    });
  }

  toggleComments(postId: number) { this.expandedComments[postId] = !this.expandedComments[postId]; }

  // --- ЛАЙКИ ---
  likePost(post: Post) {
    if (!post.id || !this.currentUser) return;
    const userId = Number(this.currentUser.id);
    this.apiService.updatePostLikes(post, userId).subscribe({
      next: (updatedPost) => {
        post.likes = updatedPost.likes;
        post.likedBy = updatedPost.likedBy;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Ошибка лайка:', err)
    });
  }

  isLiked(post: Post): boolean {
    if (!post.likedBy || !this.currentUser) return false;
    return post.likedBy.includes(Number(this.currentUser.id));
  }

  // --- УДАЛЕНИЕ ПОСТА ---
  deletePost(id: number | undefined) {
    if (!id) return;
    const postToDelete = this.userPosts.find(p => p.id === id);
    if (!postToDelete) return;
    const isAuthor = this.currentUser && String(this.currentUser.id) === String(postToDelete.userId);
    const isAdmin = this.currentUser && this.currentUser.role === 'admin';
    if (!isAuthor && !isAdmin) { alert('Вы не можете удалить этот пост!'); return; }
    this.postToDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.postToDeleteId) {
      this.apiService.deletePost(this.postToDeleteId, {
        userId: Number(this.currentUser.id),
        role: this.currentUser.role
      }).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.postToDeleteId = null;
          if (this.user?.id) this.loadUserData(this.user.id);
        },
        error: (err) => console.error(err)
      });
    }
  }

  logout() {
    this.apiService.logout().subscribe({
      next: () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        window.location.href = '/login';
      },
      error: () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    });
  }
}
