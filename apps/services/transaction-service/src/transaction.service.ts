import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { prisma, TransactionType, TransactionStatus, PropertyStatus } from '@realstate/database';
import { BlockchainService } from './blockchain.service';

@Injectable()
export class TransactionService {
  constructor(private blockchainService: BlockchainService) {}

  async getTransactionById(transactionId: string) {
    const transaction = await prisma.transaction.findUnique({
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
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async getUserTransactions(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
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
      prisma.transaction.count({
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

  async getPropertyTransactions(propertyId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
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
      prisma.transaction.count({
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

  async purchaseTokens(data: {
    userId: string;
    propertyId: string;
    tokenAmount: number;
    toAddress: string;
  }) {
    const { userId, propertyId, tokenAmount, toAddress } = data;

    // Get property details
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.status !== PropertyStatus.TOKENIZED) {
      throw new BadRequestException('Property is not tokenized');
    }

    if (!property.contractAddress) {
      throw new BadRequestException('Property contract address not found');
    }

    if (property.availableTokens < tokenAmount) {
      throw new BadRequestException('Not enough tokens available');
    }

    // Calculate total price
    const totalPrice = tokenAmount * property.pricePerToken;

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        type: TransactionType.PURCHASE,
        status: TransactionStatus.PENDING,
        propertyId,
        toUserId: userId,
        tokenAmount,
        pricePerToken: property.pricePerToken,
        totalPrice,
        toAddress,
      },
    });

    // Execute blockchain transaction
    try {
      const txResult = await this.blockchainService.purchaseTokens(
        property.contractAddress,
        tokenAmount,
        totalPrice
      );

      // Update transaction with blockchain details
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: TransactionStatus.PROCESSING,
          transactionHash: txResult.hash,
          fromAddress: property.ownerId,
        },
      });

      // Monitor transaction completion
      this.monitorTransaction(transaction.id, txResult.hash);

      return {
        ...transaction,
        transactionHash: txResult.hash,
        status: TransactionStatus.PROCESSING,
      };
    } catch (error) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: TransactionStatus.FAILED,
        },
      });

      throw new BadRequestException(`Transaction failed: ${error.message}`);
    }
  }

  async transferTokens(data: {
    fromUserId: string;
    toUserId: string;
    propertyId: string;
    tokenAmount: number;
    fromAddress: string;
    toAddress: string;
  }) {
    const { fromUserId, toUserId, propertyId, tokenAmount, fromAddress, toAddress } = data;

    // Get property details
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (!property.contractAddress) {
      throw new BadRequestException('Property contract address not found');
    }

    // Check user ownership
    const ownership = await prisma.propertyOwnership.findUnique({
      where: {
        userId_propertyId: {
          userId: fromUserId,
          propertyId,
        },
      },
    });

    if (!ownership || ownership.tokenAmount < tokenAmount) {
      throw new BadRequestException('Insufficient token balance');
    }

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        type: TransactionType.TRANSFER,
        status: TransactionStatus.PENDING,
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

    // Note: Transfer would require user's signature in the frontend
    // This is just creating the transaction record
    return transaction;
  }

  async verifyTransaction(transactionId: string) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (!transaction.transactionHash) {
      return { verified: false, message: 'No transaction hash found' };
    }

    const receipt = await this.blockchainService.getTransactionReceipt(
      transaction.transactionHash
    );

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

  private async monitorTransaction(transactionId: string, txHash: string) {
    // This would be a background job to monitor transaction completion
    setTimeout(async () => {
      try {
        const receipt = await this.blockchainService.getTransactionReceipt(txHash);

        if (receipt) {
          const transaction = await prisma.transaction.findUnique({
            where: { id: transactionId },
            include: { property: true },
          });

          if (!transaction) return;

          if (receipt.status === 1) {
            // Success
            await prisma.$transaction(async (tx) => {
              // Update transaction
              await tx.transaction.update({
                where: { id: transactionId },
                data: {
                  status: TransactionStatus.COMPLETED,
                  blockNumber: receipt.blockNumber,
                  gasUsed: receipt.gasUsed.toString(),
                  completedAt: new Date(),
                },
              });

              // Update property available tokens
              await tx.property.update({
                where: { id: transaction.propertyId },
                data: {
                  availableTokens: {
                    decrement: transaction.tokenAmount,
                  },
                },
              });

              // Update or create property ownership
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
            });
          } else {
            // Failed
            await prisma.transaction.update({
              where: { id: transactionId },
              data: {
                status: TransactionStatus.FAILED,
                blockNumber: receipt.blockNumber,
              },
            });
          }
        }
      } catch (error) {
        console.error('Error monitoring transaction:', error);
      }
    }, 5000); // Check after 5 seconds
  }
}
