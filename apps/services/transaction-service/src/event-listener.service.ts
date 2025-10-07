import { Injectable, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ethers } from 'ethers';
import { prisma, TransactionStatus } from '@realstate/database';
import { createLogger } from '@realstate/shared';

const logger = createLogger('Event-Listener');

@Injectable()
export class EventListenerService implements OnModuleInit {
  private provider: ethers.Provider;
  private contracts: Map<string, ethers.Contract> = new Map();

  onModuleInit() {
    this.initializeProvider();
    this.setupEventListeners();
  }

  private initializeProvider() {
    const rpcUrl = process.env.RPC_URL;

    if (!rpcUrl) {
      logger.warn('RPC URL not configured. Event listening disabled.');
      return;
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    logger.info('Blockchain event listener initialized');
  }

  private async setupEventListeners() {
    if (!this.provider) return;

    // Get all tokenized properties
    const properties = await prisma.property.findMany({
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

  private listenToPropertyEvents(contractAddress: string, propertyId: string) {
    if (!this.provider) return;

    const PropertyTokenABI = [
      'event TokensPurchased(address indexed buyer, uint256 amount, uint256 totalCost)',
      'event TokensTransferred(address indexed from, address indexed to, uint256 amount)',
    ];

    const contract = new ethers.Contract(contractAddress, PropertyTokenABI, this.provider);

    // Listen for TokensPurchased events
    contract.on('TokensPurchased', async (buyer, amount, totalCost, event) => {
      logger.info('TokensPurchased event detected', {
        propertyId,
        buyer,
        amount: amount.toString(),
        totalCost: totalCost.toString()
      });

      // Find pending transaction and update
      const transaction = await prisma.transaction.findFirst({
        where: {
          propertyId,
          toAddress: buyer,
          tokenAmount: Number(amount),
          status: TransactionStatus.PROCESSING,
        },
      });

      if (transaction) {
        await prisma.$transaction(async (tx) => {
          await tx.transaction.update({
            where: { id: transaction.id },
            data: {
              status: TransactionStatus.COMPLETED,
              blockNumber: event.log.blockNumber,
              completedAt: new Date(),
            },
          });

          // Update property ownership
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
          } else {
            await tx.propertyOwnership.create({
              data: {
                userId: transaction.toUserId,
                propertyId: transaction.propertyId,
                tokenAmount: transaction.tokenAmount,
              },
            });
          }

          // Update property available tokens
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

    // Listen for TokensTransferred events
    contract.on('TokensTransferred', async (from, to, amount, event) => {
      logger.info('TokensTransferred event detected', {
        propertyId,
        from,
        to,
        amount: amount.toString()
      });

      // Handle transfer event (update ownership records)
    });

    this.contracts.set(contractAddress, contract);
  }

  // Periodic check for new tokenized properties
  @Cron(CronExpression.EVERY_5_MINUTES)
  async checkForNewProperties() {
    if (!this.provider) return;

    const newProperties = await prisma.property.findMany({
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

  // Periodic check for pending transactions
  @Cron(CronExpression.EVERY_MINUTE)
  async checkPendingTransactions() {
    if (!this.provider) return;

    const pendingTransactions = await prisma.transaction.findMany({
      where: {
        status: TransactionStatus.PROCESSING,
        transactionHash: {
          not: null,
        },
      },
    });

    for (const transaction of pendingTransactions) {
      try {
        const receipt = await this.provider.getTransactionReceipt(transaction.transactionHash!);

        if (receipt) {
          if (receipt.status === 1) {
            // Success
            await prisma.transaction.update({
              where: { id: transaction.id },
              data: {
                status: TransactionStatus.COMPLETED,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
                completedAt: new Date(),
              },
            });
          } else {
            // Failed
            await prisma.transaction.update({
              where: { id: transaction.id },
              data: {
                status: TransactionStatus.FAILED,
                blockNumber: receipt.blockNumber,
              },
            });
          }
        }
      } catch (error) {
        logger.error('Error checking transaction', error, { transactionId: transaction.id });
      }
    }
  }
}
