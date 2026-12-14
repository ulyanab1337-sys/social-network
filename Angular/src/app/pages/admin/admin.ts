import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {
  users: User[] = [];
  posts: Post[] = [];
  stats = { usersCount: 0, postsCount: 0 };
  currentUser: any = null;

  showRoleModal = false;
  selectedUser: User | null = null;
  selectedRole: 'admin' | 'user' = 'user';

  showConfirmModal = false;
  confirmMessage = '';
  confirmAction: (() => void) | null = null;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) this.currentUser = JSON.parse(userStr);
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

  openConfirm(message: string, action: () => void) {
    this.confirmMessage = message;
    this.confirmAction = action;
    this.showConfirmModal = true;
  }

  // ИСПРАВЛЕНО: передаем body с userId и role
  deletePost(id: number | undefined) {
    if (!id) return;
    this.openConfirm('Удалить этот пост?', () => {
      this.apiService.deletePost(id, {
        userId: Number(this.currentUser.id),
        role: this.currentUser.role
      }).subscribe(() => this.loadPosts());
    });
  }

  openRoleModal(user: User) {
    this.selectedUser = user;
    this.selectedRole = user.role;
    this.showRoleModal = true;
  }

  saveRole() {
    if (!this.selectedUser?.id) return;
    this.apiService.updateUser(this.selectedUser.id, { role: this.selectedRole }).subscribe(() => {
      this.showRoleModal = false;
      this.loadUsers();
    });
  }

  toggleBlock(user: User) {
    if (!user.id) return;
    const newStatus = !user.isBlocked;
    const actionText = newStatus ? 'заблокировать' : 'разблокировать';
    this.openConfirm(`Вы уверены, что хотите ${actionText} пользователя ${user.name}?`, () => {
      this.apiService.updateUser(user.id!, { isBlocked: newStatus }).subscribe(() => this.loadUsers());
    });
  }

  deleteUser(id: number | undefined) {
    if (!id) return;
    this.openConfirm('Вы уверены, что хотите НАВСЕГДА удалить этого пользователя?', () => {
      this.apiService.deleteUser(id).subscribe(() => this.loadUsers());
    });
  }
}
