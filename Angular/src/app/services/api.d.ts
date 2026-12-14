import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { Post } from '../models/post.model';
import { Comment } from '../models/comment.model';
import { Subscription } from '../models/subscription.model';
export declare class ApiService {
    private http;
    private apiUrl;
    constructor(http: HttpClient);
    getUsers(): Observable<User[]>;
    getUserById(id: number): Observable<User>;
    createUser(user: User): Observable<User>;
    updateUser(id: number, user: Partial<User>): Observable<User>;
    deleteUser(id: number): Observable<void>;
    getPosts(): Observable<Post[]>;
    createPost(post: Post): Observable<Post>;
    updatePostLikes(post: Post): Observable<Post>;
    deletePost(id: number): Observable<void>;
    getCommentsByPostId(postId: number): Observable<Comment[]>;
    getAllComments(): Observable<Comment[]>;
    createComment(comment: Comment): Observable<Comment>;
    getSubscriptions(): Observable<Subscription[]>;
    subscribe(sub: Subscription): Observable<Subscription>;
    unsubscribe(id: number): Observable<void>;
}
//# sourceMappingURL=api.d.ts.map