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
exports.EventListenerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const ethers_1 = require("ethers");
const database_1 = require("@realstate/database");
const shared_1 = require("@realstate/shared");
const logger = (0, shared_1.createLogger)('Event-Listener');
let EventListenerService = class EventListenerService {
    constructor() {
        this.contracts = new Map();
    }
    onModuleInit() {
        this.initializeProvider();
        this.setupEventListeners();
    }
    initializeProvider() {
        const rpcUrl = process.env.RPC_URL;
        if (!rpcUrl) {
            logger.warn('RPC URL not configured. Event listening disabled.');
            return;
        }
        this.provider = new ethers_1.ethers.JsonRpcProvider(rpcUrl);
        logger.info('Blockchain event listener initialized');
    }
    async setupEventListeners() {
        if (!this.provider)
            return;
        const properties = await database_1.prisma.property.findMany({
            where: {
                contractAddress: {
                    not: null,
                },
            },
        });
        logger.info('Setting up event listeners for properties', { count: properties.length });
        for (const property of properties) {
            if (property.contractAddress) {
                this.listenToPropertyEvents(property.contractAddress, property.id);
            }
        }
    }
    listenToPropertyEvents(contractAddress, propertyId) {
        if (!this.provider)
            return;
        const PropertyTokenABI = [
            'event TokensPurchased(address indexed buyer, uint256 amount, uint256 totalCost)',
            'event TokensTransferred(address indexed from, address indexed to, uint256 amount)',
        ];
        const contract = new ethers_1.ethers.Contract(contractAddress, PropertyTokenABI, this.provider);
        contract.on('TokensPurchased', async (buyer, amount, totalCost, event) => {
            logger.info('TokensPurchased event detected', {
                propertyId,
                buyer,
                amount: amount.toString(),
                totalCost: totalCost.toString()
            });
            const transaction = await database_1.prisma.transaction.findFirst({
                where: {
                    propertyId,
                    toAddress: buyer,
                    tokenAmount: Number(amount),
                    status: database_1.TransactionStatus.PROCESSING,
                },
            });
            if (transaction) {
                await database_1.prisma.$transaction(async (tx) => {
                    await tx.transaction.update({
                        where: { id: transaction.id },
                        data: {
                            status: database_1.TransactionStatus.COMPLETED,
                            blockNumber: event.log.blockNumber,
                            completedAt: new Date(),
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
                    await tx.property.update({
                        where: { id: propertyId },
                        data: {
                            availableTokens: {
                                decrement: transaction.tokenAmount,
                            },
                        },
                    });
                });
                logger.info('Transaction completed', { transactionId: transaction.id });
            }
        });
        contract.on('TokensTransferred', async (from, to, amount, event) => {
            logger.info('TokensTransferred event detected', {
                propertyId,
                from,
                to,
                amount: amount.toString()
            });
        });
        this.contracts.set(contractAddress, contract);
    }
    async checkForNewProperties() {
        if (!this.provider)
            return;
        const newProperties = await database_1.prisma.property.findMany({
            where: {
                contractAddress: {
                    not: null,
                },
            },
        });
        for (const property of newProperties) {
            if (property.contractAddress && !this.contracts.has(property.contractAddress)) {
                logger.info('Setting up event listener for new property', { contractAddress: property.contractAddress });
                this.listenToPropertyEvents(property.contractAddress, property.id);
            }
        }
    }
    async checkPendingTransactions() {
        if (!this.provider)
            return;
        const pendingTransactions = await database_1.prisma.transaction.findMany({
            where: {
                status: database_1.TransactionStatus.PROCESSING,
                transactionHash: {
                    not: null,
                },
            },
        });
        for (const transaction of pendingTransactions) {
            try {
                const receipt = await this.provider.getTransactionReceipt(transaction.transactionHash);
                if (receipt) {
                    if (receipt.status === 1) {
                        await database_1.prisma.transaction.update({
                            where: { id: transaction.id },
                            data: {
                                status: database_1.TransactionStatus.COMPLETED,
                                blockNumber: receipt.blockNumber,
                                gasUsed: receipt.gasUsed.toString(),
                                completedAt: new Date(),
                            },
                        });
                    }
                    else {
                        await database_1.prisma.transaction.update({
                            where: { id: transaction.id },
                            data: {
                                status: database_1.TransactionStatus.FAILED,
                                blockNumber: receipt.blockNumber,
                            },
                        });
                    }
                }
            }
            catch (error) {
                logger.error('Error checking transaction', error, { transactionId: transaction.id });
            }
        }
    }
};
exports.EventListenerService = EventListenerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EventListenerService.prototype, "checkForNewProperties", null);
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EventListenerService.prototype, "checkPendingTransactions", null);
exports.EventListenerService = EventListenerService = __decorate([
    (0, common_1.Injectable)()
], EventListenerService);
//# sourceMappingURL=event-listener.service.js.map