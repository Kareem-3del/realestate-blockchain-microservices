"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@realstate/database");
let UserService = class UserService {
    async getUserById(userId) {
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                walletAddress: true,
                role: true,
                firstName: true,
                lastName: true,
                isEmailVerified: true,
                isActive: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async getUserByEmail(email) {
        const user = await database_1.prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                walletAddress: true,
                role: true,
                firstName: true,
                lastName: true,
                isEmailVerified: true,
                isActive: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async getUserByWallet(walletAddress) {
        const user = await database_1.prisma.user.findUnique({
            where: { walletAddress },
            select: {
                id: true,
                email: true,
                walletAddress: true,
                role: true,
                firstName: true,
                lastName: true,
                isEmailVerified: true,
                isActive: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async updateUser(userId, updateData) {
        const { userId: _userId, ...data } = updateData;
        const user = await database_1.prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                email: true,
                walletAddress: true,
                role: true,
                firstName: true,
                lastName: true,
                isEmailVerified: true,
                isActive: true,
                updatedAt: true,
            },
        });
        return user;
    }
    async getUserProperties(userId) {
        const properties = await database_1.prisma.property.findMany({
            where: { ownerId: userId },
            include: {
                ownership: {
                    select: {
                        userId: true,
                        tokenAmount: true,
                    },
                },
                _count: {
                    select: {
                        transactions: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return properties;
    }
    async getUserPortfolio(userId) {
        const ownedTokens = await database_1.prisma.propertyOwnership.findMany({
            where: { userId },
            include: {
                property: {
                    select: {
                        id: true,
                        name: true,
                        propertyType: true,
                        totalValue: true,
                        pricePerToken: true,
                        images: true,
                        status: true,
                        contractAddress: true,
                    },
                },
            },
        });
        const totalInvestment = ownedTokens.reduce((sum, ownership) => {
            return sum + ownership.tokenAmount * ownership.property.pricePerToken;
        }, 0);
        const transactions = await database_1.prisma.transaction.findMany({
            where: {
                OR: [{ fromUserId: userId }, { toUserId: userId }],
            },
            include: {
                property: {
                    select: {
                        name: true,
                        images: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });
        return {
            ownedTokens,
            totalInvestment,
            totalProperties: ownedTokens.length,
            recentTransactions: transactions,
        };
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)()
], UserService);
//# sourceMappingURL=user.service.js.map