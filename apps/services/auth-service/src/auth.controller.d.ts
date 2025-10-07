import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(data: any): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    login(data: any): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    walletAuth(data: any): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    refresh(data: any): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    validateToken(data: any): Promise<{
        valid: boolean;
        payload: any;
    } | {
        valid: boolean;
        payload?: undefined;
    }>;
}
//# sourceMappingURL=auth.controller.d.ts.map