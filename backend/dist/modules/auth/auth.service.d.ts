import { RegisterInput, LoginInput } from './auth.schema';
export declare function register(input: RegisterInput): Promise<{
    user: {
        email: string;
        username: string;
        id: string;
        avatarUrl: string | null;
        createdAt: Date;
    };
    accessToken: string;
    refreshToken: string;
}>;
export declare function login(input: LoginInput): Promise<{
    user: {
        email: string;
        username: string;
        id: string;
        avatarUrl: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    accessToken: string;
    refreshToken: string;
}>;
export declare function refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
}>;
//# sourceMappingURL=auth.service.d.ts.map