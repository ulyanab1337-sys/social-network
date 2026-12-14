import { OnInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../services/api';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
export declare class AdminComponent implements OnInit {
    private apiService;
    private cdr;
    users: User[];
    posts: Post[];
    stats: {
        usersCount: number;
        postsCount: number;
    };
    showRoleModal: boolean;
    selectedUser: User | null;
    selectedRole: 'admin' | 'user';
    showConfirmModal: boolean;
    confirmMessage: string;
    confirmAction: (() => void) | null;
    constructor(apiService: ApiService, cdr: ChangeDetectorRef);
    ngOnInit(): void;
    loadUsers(): void;
    loadPosts(): void;
    openConfirm(message: string, action: () => void): void;
    deletePost(id: number | undefined): void;
    openRoleModal(user: User): void;
    saveRole(): void;
    toggleBlock(user: User): void;
    deleteUser(id: number | undefined): void;
}
//# sourceMappingURL=admin.d.ts.map