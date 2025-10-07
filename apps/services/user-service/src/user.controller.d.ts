import { UserService } from './user.service';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    getUser(data: {
        userId: string;
    }): Promise<{
        id: string;
        email: string;
        walletAddress: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string;
        lastName: string;
        isEmailVerified: boolean;
        isActive: boolean;
        createdAt: Date;
    }>;
    getUserByEmail(data: {
        email: string;
    }): Promise<{
        id: string;
        email: string;
        walletAddress: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string;
        lastName: string;
        isEmailVerified: boolean;
        isActive: boolean;
        createdAt: Date;
    }>;
    getUserByWallet(data: {
        walletAddress: string;
    }): Promise<{
        id: string;
        email: string;
        walletAddress: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string;
        lastName: string;
        isEmailVerified: boolean;
        isActive: boolean;
        createdAt: Date;
    }>;
    updateUser(data: {
        userId: string;
        [key: string]: any;
    }): Promise<{
        id: string;
        email: string;
        walletAddress: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        firstName: string;
        lastName: string;
        isEmailVerified: boolean;
        isActive: boolean;
        updatedAt: Date;
    }>;
    getUserProperties(data: {
        userId: string;
    }): Promise<({
        _count: {
            transactions: number;
        };
        ownership: {
            userId: string;
            tokenAmount: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string;
        propertyType: import(".prisma/client").$Enums.PropertyType;
        address: string;
        city: string;
        state: string;
        country: string;
        zipCode: string;
        latitude: number | null;
        longitude: number | null;
        totalValue: number;
        totalSupply: number;
        pricePerToken: number;
        availableTokens: number;
        images: string[];
        documents: string[];
        contractAddress: string | null;
        tokenSymbol: string | null;
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
    })[]>;
    getUserPortfolio(data: {
        userId: string;
    }): Promise<{
        ownedTokens: ({
            property: {
                id: string;
                name: string;
                propertyType: import(".prisma/client").$Enums.PropertyType;
                totalValue: number;
                pricePerToken: number;
                images: string[];
                contractAddress: string | null;
                status: import(".prisma/client").$Enums.PropertyStatus;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            propertyId: string;
            tokenAmount: number;
        })[];
        totalInvestment: number;
        totalProperties: number;
        recentTransactions: ({
            property: {
                name: string;
                images: string[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            pricePerToken: number;
            status: import(".prisma/client").$Enums.TransactionStatus;
            propertyId: string;
            tokenAmount: number;
            type: import(".prisma/client").$Enums.TransactionType;
            fromUserId: string | null;
            toUserId: string;
            totalPrice: number;
            transactionHash: string | null;
            blockNumber: number | null;
            fromAddress: string | null;
            toAddress: string;
            gasUsed: string | null;
            gasFee: string | null;
            completedAt: Date | null;
        })[];
    }>;
}
//# sourceMappingURL=user.controller.d.ts.map