import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { Post } from '../../models/post.model';
import { Comment } from '../../models/comment.model';
import { Subscription } from '../../models/subscription.model';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class FeedComponent implements OnInit {
  subscribedPosts: Post[] = [];
  recommendedPosts: Post[] = [];

  newPostText = '';
  currentUser: any = null;
  comments: { [postId: number]: Comment[] } = {};
  newCommentText: { [postId: number]: string } = {};

  mySubscriptions: number[] = [];
  allSubscriptions: Subscription[] = [];
  localLikes: { [postId: number]: number } = {};
  expandedComments: { [postId: number]: boolean } = {};
  allUsers: any[] = [];

  // Модальное окно удаления
  showDeleteModal = false;
  postToDeleteId: number | null = null;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
  }

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    if (!this.currentUser) return;

    this.apiService.getUsers().subscribe(users => {
      this.allUsers = users;
      this.apiService.getSubscriptions().subscribe(subs => {
        this.allSubscriptions = subs;
        this.mySubscriptions = subs
          .filter(s => Number(s.followerId) === Number(this.currentUser.id))
          .map(s => Number(s.followingId));
        this.loadPosts();
      });
    });
  }

  loadPosts() {
    this.apiService.getPosts().subscribe(allPosts => {
      const sortedPosts = allPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      this.subscribedPosts = sortedPosts.filter(post =>
        this.mySubscriptions.includes(Number(post.userId)) ||
        Number(post.userId) === Number(this.currentUser.id)
      );

      this.recommendedPosts = sortedPosts.filter(post =>
        !this.mySubscriptions.includes(Number(post.userId)) &&
        Number(post.userId) !== Number(this.currentUser.id)
      );

      const allPostsCombined = [...this.subscribedPosts, ...this.recommendedPosts];
      allPostsCombined.forEach(post => {
        if (post.id) this.loadComments(post.id);
      });

      this.cdr.detectChanges();
    });
  }

  getAvatar(userId: number): string {
    const user = this.allUsers.find(u => Number(u.id) === Number(userId));
    return user ? user.avatar : '👤';
  }

  isAvatarImage(avatar: string): boolean {
    return avatar ? avatar.startsWith('http') : false;
  }

  loadComments(postId: number) {
    this.apiService.getCommentsByPostId(postId).subscribe(data => {
      this.comments[postId] = data;
      this.cdr.detectChanges();
    });
  }

  addComment(postId: number) {
    const text = this.newCommentText[postId];
    if (!text || !text.trim() || !this.currentUser) return;
    const newComment: Comment = {
      postId: Number(postId),
      authorName: this.currentUser.name,
      text,
      date: new Date().toISOString(),
      userId: Number(this.currentUser.id) // <-- ДОБАВИТЬ ЭТО
    };
    this.apiService.createComment(newComment).subscribe({
      next: () => {
        this.newCommentText[postId] = '';
        this.loadAllData();
      },
      error: (err) => console.error('Ошибка при создании комментария:', err)
    });
  }

  toggleComments(postId: number) {
    this.expandedComments[postId] = !this.expandedComments[postId];
  }

  isSubscribed(userId: number): boolean {
    return this.mySubscriptions.includes(Number(userId));
  }

  toggleSubscribe(authorId: number) {
    if (Number(authorId) === Number(this.currentUser.id)) return;

    if (this.isSubscribed(authorId)) {
      const sub = this.allSubscriptions.find(s =>
        Number(s.followerId) === Number(this.currentUser.id) && Number(s.followingId) === Number(authorId)
      );
      if (sub && sub.id) {
        this.apiService.unsubscribe(Number(sub.id)).subscribe(() => this.loadAllData());
      }
    } else {
      const newSub: Subscription = { followerId: Number(this.currentUser.id), followingId: Number(authorId) };
      this.apiService.subscribe(newSub).subscribe(() => this.loadAllData());
    }
  }

  onAddPost() {
    if (!this.newPostText.trim() || !this.currentUser) return;

    const allPosts = [...this.subscribedPosts, ...this.recommendedPosts];
    const maxId = allPosts.length > 0 ? Math.max(...allPosts.map(p => Number(p.id) || 0)) : 0;

    const newPost: Post = {
      id: maxId + 1,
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

  // ИСПРАВЛЕНО: передаем userId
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

  // ИСПРАВЛЕНО: проверяем по likedBy, а не по localStorage
  isLiked(post: Post): boolean {
    if (!post.likedBy || !this.currentUser) return false;
    return post.likedBy.includes(Number(this.currentUser.id));
  }

  deletePost(id: number | undefined) {
    if (!id) return;
    const postToDelete = [...this.subscribedPosts, ...this.recommendedPosts].find(p => p.id === id);
    if (!postToDelete) return;

    const isAuthor = this.currentUser && String(this.currentUser.id) === String(postToDelete.userId);
    const isAdmin = this.currentUser && this.currentUser.role === 'admin';

    if (!isAuthor && !isAdmin) {
      alert('Вы не можете удалить этот пост!');
      return;
    }
    this.postToDeleteId = id;
    this.showDeleteModal = true;
  }

  // ИСПРАВЛЕНО: передаем body с userId и role
  confirmDelete() {
    if (this.postToDeleteId) {
      this.apiService.deletePost(this.postToDeleteId, {
        userId: Number(this.currentUser.id),
        role: this.currentUser.role
      }).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.postToDeleteId = null;
          this.loadPosts();
        },
        error: (err) => console.error(err)
      });
    }
  }

  goToAdmin() { window.location.href = '/admin'; }

  // ИСПРАВЛЕНО: вызываем logout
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
