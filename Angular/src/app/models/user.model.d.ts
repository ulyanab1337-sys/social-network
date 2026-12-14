export interface User {
    id?: number;
    email: string;
    password?: string;
    name: string;
    role: 'admin' | 'user';
    avatar: string;
    bio?: string;
    isBlocked?: boolean;
}
//# sourceMappingURL=user.model.d.ts.map