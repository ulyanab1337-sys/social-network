import { OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
import { Comment as UserComment } from '../../models/comment.model';
import { Subscription } from '../../models/subscription.model';
export declare class ProfileComponent implements OnInit {
    private route;
    private apiService;
    private cdr;
    user: User | null;
    userPosts: Post[];
    currentUser: any;
    isOwnProfile: boolean;
    isSubscribed: boolean;
    currentSubscription: Subscription | null;
    followersCount: number;
    followingCount: number;
    comments: {
        [postId: number]: UserComment[];
    };
    newCommentText: {
        [postId: number]: string;
    };
    expandedComments: {
        [postId: number]: boolean;
    };
    showEditModal: boolean;
    editName: string;
    editBio: string;
    editAvatar: string;
    availableAvatars: string[];
    constructor(route: ActivatedRoute, apiService: ApiService, cdr: ChangeDetectorRef);
    ngOnInit(): void;
    loadUserData(id: number): void;
    openEditModal(): void;
    saveProfile(): void;
    checkSubscription(userId: number): void;
    toggleSubscription(): void;
    addComment(postId: number): void;
    toggleComments(postId: number): void;
    likePost(post: Post): void;
    isLiked(postId: number | undefined): boolean;
}
//# sourceMappingURL=profile.d.ts.map