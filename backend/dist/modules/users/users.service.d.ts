export declare function getProfile(userId: string): Promise<{
    email: string;
    username: string;
    id: string;
    avatarUrl: string | null;
    createdAt: Date;
    _count: {
        quotes: number;
        saved: number;
    };
}>;
export declare function updateProfile(userId: string, data: {
    username?: string;
    avatarUrl?: string;
}): Promise<{
    email: string;
    username: string;
    id: string;
    avatarUrl: string | null;
    createdAt: Date;
}>;
export declare function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
//# sourceMappingURL=users.service.d.ts.map