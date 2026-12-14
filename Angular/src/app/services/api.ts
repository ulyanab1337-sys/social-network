import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Post } from '../models/post.model';
import { Comment } from '../models/comment.model';
import { Subscription } from '../models/subscription.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'http://localhost:3000'; // Или '/api', если используете прокси

  constructor(private http: HttpClient) { }

  getUsers(): Observable<User[]> { return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(map(d => d || [])); }
  getUserById(id: number): Observable<User> { return this.http.get<User>(`${this.apiUrl}/users/${id}`); }
  createUser(user: User): Observable<User> { return this.http.post<User>(`${this.apiUrl}/users`, user); }
  updateUser(id: number, user: Partial<User>): Observable<User> { return this.http.patch<User>(`${this.apiUrl}/users/${id}`, user); }
  deleteUser(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/users/${id}`); }

  getPosts(): Observable<Post[]> { return this.http.get<Post[]>(`${this.apiUrl}/posts`).pipe(map(d => d || [])); }
  createPost(post: Post): Observable<Post> { return this.http.post<Post>(`${this.apiUrl}/posts`, post); }

  // Обновленный метод для лайков (передает userId)
  updatePostLikes(post: Post, userId: number): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/posts/${post.id}`, { userId });
  }

  deletePost(id: number, body: { userId: number; role: string }): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/posts/${id}`, { body });
  }

  getCommentsByPostId(postId: number): Observable<Comment[]> { return this.http.get<Comment[]>(`${this.apiUrl}/comments?postId=${postId}`).pipe(map(d => d || [])); }
  getAllComments(): Observable<Comment[]> { return this.http.get<Comment[]>(`${this.apiUrl}/comments`).pipe(map(d => d || [])); }
  createComment(comment: Comment): Observable<Comment> { return this.http.post<Comment>(`${this.apiUrl}/comments`, comment); }

  getSubscriptions(): Observable<Subscription[]> { return this.http.get<Subscription[]>(`${this.apiUrl}/subscriptions`).pipe(map(d => d || [])); }
  subscribe(sub: Subscription): Observable<Subscription> { return this.http.post<Subscription>(`${this.apiUrl}/subscriptions`, sub); }
  unsubscribe(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/subscriptions/${id}`); }

  login(email: string, password: string): Observable<any> { return this.http.post(`${this.apiUrl}/users/login`, { email, password }); }
  logout(): Observable<any> { return this.http.post(`${this.apiUrl}/users/logout`, {}); }
}
