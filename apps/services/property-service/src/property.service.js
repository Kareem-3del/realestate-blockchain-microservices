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
exports.PropertyService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@realstate/database");
const blockchain_service_1 = require("./blockchain.service");
let PropertyService = class PropertyService {
    constructor(blockchainService) {
        this.blockchainService = blockchainService;
    }
    async getPropertyById(propertyId) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        walletAddress: true,
                    },
                },
                ownership: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                email: true,
                                firstName: true,
                                lastName: true,
                                walletAddress: true,
                            },
                        },
                    },
                },
                transactions: {
                    take: 10,
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        return property;
    }
    async getMarketplace(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [properties, total] = await Promise.all([
            database_1.prisma.property.findMany({
                where: {
                    status: {
                        in: [database_1.PropertyStatus.TOKENIZED, database_1.PropertyStatus.APPROVED],
                    },
                    availableTokens: {
                        gt: 0,
                    },
                },
                include: {
                    owner: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    _count: {
                        select: {
                            transactions: true,
                        },
                    },
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            database_1.prisma.property.count({
                where: {
                    status: {
                        in: [database_1.PropertyStatus.TOKENIZED, database_1.PropertyStatus.APPROVED],
                    },
                    availableTokens: {
                        gt: 0,
                    },
                },
            }),
        ]);
        return {
            properties,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async createProperty(data) {
        const { ownerId, ...propertyData } = data;
        const availableTokens = propertyData.totalSupply;
        const property = await database_1.prisma.property.create({
            data: {
                ...propertyData,
                availableTokens,
                ownerId,
                status: database_1.PropertyStatus.DRAFT,
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        return property;
    }
    async updateProperty(propertyId, userId, updateData) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (property.ownerId !== userId) {
            throw new common_1.ForbiddenException('You do not have permission to update this property');
        }
        if (property.status === database_1.PropertyStatus.TOKENIZED) {
            throw new common_1.BadRequestException('Cannot update tokenized property');
        }
        const { propertyId: _id, userId: _userId, ...data } = updateData;
        const updatedProperty = await database_1.prisma.property.update({
            where: { id: propertyId },
            data,
        });
        return updatedProperty;
    }
    async deleteProperty(propertyId) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (property.status === database_1.PropertyStatus.TOKENIZED) {
            throw new common_1.BadRequestException('Cannot delete tokenized property');
        }
        await database_1.prisma.property.delete({
            where: { id: propertyId },
        });
        return { message: 'Property deleted successfully' };
    }
    async tokenizeProperty(propertyId, userId) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (property.ownerId !== userId) {
            throw new common_1.ForbiddenException('You do not have permission to tokenize this property');
        }
        if (property.status !== database_1.PropertyStatus.APPROVED) {
            throw new common_1.BadRequestException('Property must be approved before tokenization');
        }
        if (property.contractAddress) {
            throw new common_1.BadRequestException('Property is already tokenized');
        }
        const { contractAddress, tokenSymbol } = await this.blockchainService.deployPropertyToken(property);
        const updatedProperty = await database_1.prisma.property.update({
            where: { id: propertyId },
            data: {
                contractAddress,
                tokenSymbol,
                status: database_1.PropertyStatus.TOKENIZED,
            },
        });
        return updatedProperty;
    }
    async approveProperty(propertyId) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        if (property.status !== database_1.PropertyStatus.PENDING_APPROVAL) {
            throw new common_1.BadRequestException('Property is not pending approval');
        }
        const updatedProperty = await database_1.prisma.property.update({
            where: { id: propertyId },
            data: {
                status: database_1.PropertyStatus.APPROVED,
            },
        });
        return updatedProperty;
    }
    async rejectProperty(propertyId, reason) {
        const property = await database_1.prisma.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Property not found');
        }
        const updatedProperty = await database_1.prisma.property.update({
            where: { id: propertyId },
            data: {
                status: database_1.PropertyStatus.REJECTED,
            },
        });
        return { ...updatedProperty, rejectionReason: reason };
    }
};
exports.PropertyService = PropertyService;
exports.PropertyService = PropertyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [blockchain_service_1.BlockchainService])
], PropertyService);
//# sourceMappingURL=property.service.js.map