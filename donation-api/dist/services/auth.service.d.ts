import type { AuthProvider } from "@prisma/client";
export declare function registerUser(input: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
}): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    user: {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        phone: string | null;
        avatar_url: string | null;
        auth_provider: import("@prisma/client").$Enums.AuthProvider;
        bio: string | null;
        is_verified: boolean;
        role: import("@prisma/client").$Enums.UserRole;
        is_banned: boolean;
        fcm_token: string | null;
        stripe_connect_account_id: string | null;
        created_at: Date;
        updated_at: Date;
    };
}>;
export declare function loginUser(input: {
    email: string;
    password: string;
}): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    user: {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        phone: string | null;
        avatar_url: string | null;
        auth_provider: import("@prisma/client").$Enums.AuthProvider;
        bio: string | null;
        is_verified: boolean;
        role: import("@prisma/client").$Enums.UserRole;
        is_banned: boolean;
        fcm_token: string | null;
        stripe_connect_account_id: string | null;
        created_at: Date;
        updated_at: Date;
    };
}>;
export declare function refreshSession(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    user: {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        phone: string | null;
        avatar_url: string | null;
        auth_provider: import("@prisma/client").$Enums.AuthProvider;
        bio: string | null;
        is_verified: boolean;
        role: import("@prisma/client").$Enums.UserRole;
        is_banned: boolean;
        fcm_token: string | null;
        stripe_connect_account_id: string | null;
        created_at: Date;
        updated_at: Date;
    };
}>;
export declare function logoutUser(refreshToken: string): Promise<void>;
export declare function oauthWithFirebase(idToken: string, provider: AuthProvider): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    user: {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        phone: string | null;
        avatar_url: string | null;
        auth_provider: import("@prisma/client").$Enums.AuthProvider;
        bio: string | null;
        is_verified: boolean;
        role: import("@prisma/client").$Enums.UserRole;
        is_banned: boolean;
        fcm_token: string | null;
        stripe_connect_account_id: string | null;
        created_at: Date;
        updated_at: Date;
    };
}>;
export declare function requestPasswordReset(email: string): Promise<void>;
export declare function resetPasswordWithToken(token: string, newPassword: string): Promise<void>;
