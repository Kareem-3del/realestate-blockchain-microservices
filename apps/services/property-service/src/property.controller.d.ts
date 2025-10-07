import { PropertyService } from './property.service';
export declare class PropertyController {
    private readonly propertyService;
    constructor(propertyService: PropertyService);
    getProperty(data: {
        propertyId: string;
    }): Promise<{
        owner: {
            id: string;
            email: string;
            walletAddress: string | null;
            firstName: string;
            lastName: string;
        };
        transactions: {
            pricePerToken: number;
            blockNumber: number | null;
            propertyId: string;
            id: string;
            status: import(".prisma/client").$Enums.TransactionStatus;
            createdAt: Date;
            updatedAt: Date;
            type: import(".prisma/client").$Enums.TransactionType;
            fromUserId: string | null;
            toUserId: string;
            tokenAmount: number;
            totalPrice: number;
            transactionHash: string | null;
            fromAddress: string | null;
            toAddress: string;
            gasUsed: string | null;
            gasFee: string | null;
            completedAt: Date | null;
        }[];
        ownership: ({
            user: {
                id: string;
                email: string;
                walletAddress: string | null;
                firstName: string;
                lastName: string;
            };
        } & {
            propertyId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            tokenAmount: number;
        })[];
    } & {
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getMarketplace(data: {
        page?: number;
        limit?: number;
    }): Promise<{
        properties: ({
            owner: {
                id: string;
                firstName: string;
                lastName: string;
            };
            _count: {
                transactions: number;
            };
        } & {
            totalSupply: number;
            pricePerToken: number;
            contractAddress: string | null;
            tokenSymbol: string | null;
            id: string;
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
            availableTokens: number;
            images: string[];
            documents: string[];
            status: import(".prisma/client").$Enums.PropertyStatus;
            ownerId: string;
            createdAt: Date;
            updatedAt: Date;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    createProperty(data: any): Promise<{
        owner: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    } & {
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateProperty(data: {
        propertyId: string;
        userId: string;
        [key: string]: any;
    }): Promise<{
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteProperty(data: {
        propertyId: string;
    }): Promise<{
        message: string;
    }>;
    tokenizeProperty(data: {
        propertyId: string;
        userId: string;
    }): Promise<{
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    approveProperty(data: {
        propertyId: string;
    }): Promise<{
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    rejectProperty(data: {
        propertyId: string;
        reason?: string;
    }): Promise<{
        rejectionReason: string | undefined;
        totalSupply: number;
        pricePerToken: number;
        contractAddress: string | null;
        tokenSymbol: string | null;
        id: string;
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
        availableTokens: number;
        images: string[];
        documents: string[];
        status: import(".prisma/client").$Enums.PropertyStatus;
        ownerId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
//# sourceMappingURL=property.controller.d.ts.map