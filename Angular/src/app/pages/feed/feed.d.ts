import { OnInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../services/api';
import { Post } from '../../models/post.model';
import { Comment } from '../../models/comment.model';
import { Subscription } from '../../models/subscription.model';
export declare class FeedComponent implements OnInit {
    private apiService;
    private cdr;
    subscribedPosts: Post[];
    recommendedPosts: Post[];
    newPostText: string;
    currentUser: any;
    comments: {
        [postId: number]: Comment[];
    };
    newCommentText: {
        [postId: number]: string;
    };
    mySubscriptions: number[];
    allSubscriptions: Subscription[];
    localLikes: {
        [postId: number]: number;
    };
    expandedComments: {
        [postId: number]: boolean;
    };
    allUsers: any[];
    constructor(apiService: ApiService, cdr: ChangeDetectorRef);
    ngOnInit(): void;
    loadAllData(): void;
    loadPosts(): void;
    getAvatar(userId: number): string;
    isAvatarImage(avatar: string): boolean;
    loadComments(postId: number): void;
    addComment(postId: number): void;
    toggleComments(postId: number): void;
    isSubscribed(userId: number): boolean;
    toggleSubscribe(authorId: number): void;
    onAddPost(): void;
    likePost(post: Post): void;
    isLiked(postId: number | undefined): boolean;
    deletePost(id: number | undefined): void;
    goToAdmin(): void;
    logout(): void;
}
//# sourceMappingURL=feed.d.ts.map