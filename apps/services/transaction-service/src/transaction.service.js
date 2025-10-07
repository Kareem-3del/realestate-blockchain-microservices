"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@realstate/database");
const blockchain_service_1 = require("./blockchain.service");
let TransactionService = class TransactionService {
    constructor(blockchainService) {
        this.blockchainService = blockchainService;
    }
    async getTransactionById(transactionId) {
        const transaction = await database_1.prisma.transaction.findUnique({
            where: { id: transactionId },
            include: {
                property: {
                    select: {
                        id: true,
                        name: true,
                        images: true,
                        contractAddress: true,
                    },
                },
                fromUser: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        walletAddress: true,
                    },
                },
                toUser: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        walletAddress: true,
                    },
                },
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        return transaction;
    }
    async getUserTransactions(userId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [transactions, total] = await Promise.all([
            database_1.prisma.transaction.findMany({
                where: {
                    OR: [{ fromUserId: userId }, { toUserId: userId }],
                },
                include: {
                    property: {
                        select: {
                            id: true,
                            name: true,
                            images: true,
                        },
                    },
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            database_1.prisma.transaction.count({
                where: {
                    OR: [{ fromUserId: userId }, { toUserId: userId }],
                },
            }),
        ]);
        return {
            transactions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getPropertyTransactions(propertyId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [transactions, total] = await Promise.all([
            database_1.prisma.transaction.findMany({
                where: { propertyId },
                include: {
                    fromUser: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    toUser: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            database_1.prisma.transaction.count({
                where: { propertyId },
            }),
        ]);
        return {
            transactions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async purchaseTokens(data) {
        const { userId, propertyId, tokenAmount, toAddress } = data;
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (property.status !== database_1.PropertyStatus.TOKENIZED) {
            throw new common_1.BadRequestException('Property is not tokenized');
        }
        if (!property.contractAddress) {
            throw new common_1.BadRequestException('Property contract address not found');
        }
        if (property.availableTokens < tokenAmount) {
            throw new common_1.BadRequestException('Not enough tokens available');
        }
        const totalPrice = tokenAmount * property.pricePerToken;
        const transaction = await database_1.prisma.transaction.create({
            data: {
                type: database_1.TransactionType.PURCHASE,
                status: database_1.TransactionStatus.PENDING,
                propertyId,
                toUserId: userId,
                tokenAmount,
                pricePerToken: property.pricePerToken,
                totalPrice,
                toAddress,
            },
        });
        try {
            const txResult = await this.blockchainService.purchaseTokens(property.contractAddress, tokenAmount, totalPrice);
            await database_1.prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    status: database_1.TransactionStatus.PROCESSING,
                    transactionHash: txResult.hash,
                    fromAddress: property.ownerId,
                },
            });
            this.monitorTransaction(transaction.id, txResult.hash);
            return {
                ...transaction,
                transactionHash: txResult.hash,
                status: database_1.TransactionStatus.PROCESSING,
            };
        }
        catch (error) {
            await database_1.prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    status: database_1.TransactionStatus.FAILED,
                },
            });
            throw new common_1.BadRequestException(`Transaction failed: ${error.message}`);
        }
    }
    async transferTokens(data) {
        const { fromUserId, toUserId, propertyId, tokenAmount, fromAddress, toAddress } = data;
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (!property.contractAddress) {
            throw new common_1.BadRequestException('Property contract address not found');
        }
        const ownership = await database_1.prisma.propertyOwnership.findUnique({
            where: {
                userId_propertyId: {
                    userId: fromUserId,
                    propertyId,
                },
            },
        });
        if (!ownership || ownership.tokenAmount < tokenAmount) {
            throw new common_1.BadRequestException('Insufficient token balance');
        }
        const transaction = await database_1.prisma.transaction.create({
            data: {
                type: database_1.TransactionType.TRANSFER,
                status: database_1.TransactionStatus.PENDING,
                propertyId,
                fromUserId,
                toUserId,
                tokenAmount,
                pricePerToken: property.pricePerToken,
                totalPrice: tokenAmount * property.pricePerToken,
                fromAddress,
                toAddress,
            },
        });
        return transaction;
    }
    async verifyTransaction(transactionId) {
        const transaction = await database_1.prisma.transaction.findUnique({
            where: { id: transactionId },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (!transaction.transactionHash) {
            return { verified: false, message: 'No transaction hash found' };
        }
        const receipt = await this.blockchainService.getTransactionReceipt(transaction.transactionHash);
        if (receipt) {
            return {
                verified: true,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
                status: receipt.status === 1 ? 'SUCCESS' : 'FAILED',
            };
        }
        return { verified: false, message: 'Transaction not found on blockchain' };
    }
    async monitorTransaction(transactionId, txHash) {
        setTimeout(async () => {
            try {
                const receipt = await this.blockchainService.getTransactionReceipt(txHash);
                if (receipt) {
                    const transaction = await database_1.prisma.transaction.findUnique({
                        where: { id: transactionId },
                        include: { property: true },
                    });
                    if (!transaction)
                        return;
                    if (receipt.status === 1) {
                        await database_1.prisma.$transaction(async (tx) => {
                            await tx.transaction.update({
                                where: { id: transactionId },
                                data: {
                                    status: database_1.TransactionStatus.COMPLETED,
                                    blockNumber: receipt.blockNumber,
                                    gasUsed: receipt.gasUsed.toString(),
                                    completedAt: new Date(),
                                },
                            });
                            await tx.property.update({
                                where: { id: transaction.propertyId },
                                data: {
                                    availableTokens: {
                                        decrement: transaction.tokenAmount,
                                    },
                                },
                            });
                            const existingOwnership = await tx.propertyOwnership.findUnique({
                                where: {
                                    userId_propertyId: {
                                        userId: transaction.toUserId,
                                        propertyId: transaction.propertyId,
                                    },
                                },
                            });
                            if (existingOwnership) {
                                await tx.propertyOwnership.update({
                                    where: {
                                        userId_propertyId: {
                                            userId: transaction.toUserId,
                                            propertyId: transaction.propertyId,
                                        },
                                    },
                                    data: {
                                        tokenAmount: {
                                            increment: transaction.tokenAmount,
                                        },
                                    },
                                });
                            }
                            else {
                                await tx.propertyOwnership.create({
                                    data: {
                                        userId: transaction.toUserId,
                                        propertyId: transaction.propertyId,
                                        tokenAmount: transaction.tokenAmount,
                                    },
                                });
                            }
                        });
                    }
                    else {
                        await database_1.prisma.transaction.update({
                            where: { id: transactionId },
                            data: {
                                status: database_1.TransactionStatus.FAILED,
                                blockNumber: receipt.blockNumber,
                            },
                        });
                    }
                }
            }
            catch (error) {
                console.error('Error monitoring transaction:', error);
            }
        }, 5000);
    }
};
exports.TransactionService = TransactionService;
exports.TransactionService = TransactionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [blockchain_service_1.BlockchainService])
], TransactionService);
//# sourceMappingURL=transaction.service.js.map