import { TransactionService } from './transaction.service';
export declare class TransactionController {
    private readonly transactionService;
    constructor(transactionService: TransactionService);
    getTransaction(data: {
        transactionId: string;
    }): Promise<{
        property: {
            id: string;
            name: string;
            images: string[];
            contractAddress: string | null;
        };
        fromUser: {
            id: string;
            email: string;
            walletAddress: string | null;
            firstName: string;
            lastName: string;
        } | null;
        toUser: {
            id: string;
            email: string;
            walletAddress: string | null;
            firstName: string;
            lastName: string;
        };
    } & {
        type: import(".prisma/client").$Enums.TransactionType;
        id: string;
        status: import(".prisma/client").$Enums.TransactionStatus;
        propertyId: string;
        fromUserId: string | null;
        toUserId: string;
        tokenAmount: number;
        pricePerToken: number;
        totalPrice: number;
        transactionHash: string | null;
        blockNumber: number | null;
        fromAddress: string | null;
        toAddress: string;
        gasUsed: string | null;
        gasFee: string | null;
        createdAt: Date;
        updatedAt: Date;
        completedAt: Date | null;
    }>;
    getUserTransactions(data: {
        userId: string;
        page?: number;
        limit?: number;
    }): Promise<{
        transactions: ({
            property: {
                id: string;
                name: string;
                images: string[];
            };
        } & {
            type: import(".prisma/client").$Enums.TransactionType;
            id: string;
            status: import(".prisma/client").$Enums.TransactionStatus;
            propertyId: string;
            fromUserId: string | null;
            toUserId: string;
            tokenAmount: number;
            pricePerToken: number;
            totalPrice: number;
            transactionHash: string | null;
            blockNumber: number | null;
            fromAddress: string | null;
            toAddress: string;
            gasUsed: string | null;
            gasFee: string | null;
            createdAt: Date;
            updatedAt: Date;
            completedAt: Date | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getPropertyTransactions(data: {
        propertyId: string;
        page?: number;
        limit?: number;
    }): Promise<{
        transactions: ({
            fromUser: {
                id: string;
                firstName: string;
                lastName: string;
            } | null;
            toUser: {
                id: string;
                firstName: string;
                lastName: string;
            };
        } & {
            type: import(".prisma/client").$Enums.TransactionType;
            id: string;
            status: import(".prisma/client").$Enums.TransactionStatus;
            propertyId: string;
            fromUserId: string | null;
            toUserId: string;
            tokenAmount: number;
            pricePerToken: number;
            totalPrice: number;
            transactionHash: string | null;
            blockNumber: number | null;
            fromAddress: string | null;
            toAddress: string;
            gasUsed: string | null;
            gasFee: string | null;
            createdAt: Date;
            updatedAt: Date;
            completedAt: Date | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    purchaseTokens(data: any): Promise<{
        transactionHash: any;
        status: "PROCESSING";
        type: import(".prisma/client").$Enums.TransactionType;
        id: string;
        propertyId: string;
        fromUserId: string | null;
        toUserId: string;
        tokenAmount: number;
        pricePerToken: number;
        totalPrice: number;
        blockNumber: number | null;
        fromAddress: string | null;
        toAddress: string;
        gasUsed: string | null;
        gasFee: string | null;
        createdAt: Date;
        updatedAt: Date;
        completedAt: Date | null;
    }>;
    transferTokens(data: any): Promise<{
        type: import(".prisma/client").$Enums.TransactionType;
        id: string;
        status: import(".prisma/client").$Enums.TransactionStatus;
        propertyId: string;
        fromUserId: string | null;
        toUserId: string;
        tokenAmount: number;
        pricePerToken: number;
        totalPrice: number;
        transactionHash: string | null;
        blockNumber: number | null;
        fromAddress: string | null;
        toAddress: string;
        gasUsed: string | null;
        gasFee: string | null;
        createdAt: Date;
        updatedAt: Date;
        completedAt: Date | null;
    }>;
    verifyTransaction(data: {
        transactionId: string;
    }): Promise<{
        verified: boolean;
        message: string;
        blockNumber?: undefined;
        gasUsed?: undefined;
        status?: undefined;
    } | {
        verified: boolean;
        blockNumber: any;
        gasUsed: any;
        status: string;
        message?: undefined;
    }>;
}
//# sourceMappingURL=transaction.controller.d.ts.map