import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private jwtService;
    constructor(jwtService: JwtService);
    register(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        walletAddress?: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    login(data: {
        email: string;
        password: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    walletAuth(data: {
        walletAddress: string;
        signature: string;
        message: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            walletAddress: string;
        };
    }>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    validateToken(token: string): Promise<{
        valid: boolean;
        payload: any;
    } | {
        valid: boolean;
        payload?: undefined;
    }>;
    private generateTokens;
}
//# sourceMappingURL=auth.service.d.ts.map