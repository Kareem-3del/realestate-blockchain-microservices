import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@realstate/database';

@Injectable()
export class UserService {
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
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
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getUserByEmail(email: string) {
    const user = await prisma.user.findUnique({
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
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getUserByWallet(walletAddress: string) {
    const user = await prisma.user.findUnique({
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
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUser(userId: string, updateData: any) {
    const { userId: _userId, ...data } = updateData;

    const user = await prisma.user.update({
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

  async getUserProperties(userId: string) {
    const properties = await prisma.property.findMany({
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

  async getUserPortfolio(userId: string) {
    const ownedTokens = await prisma.propertyOwnership.findMany({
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

    // Calculate total investment value
    const totalInvestment = ownedTokens.reduce((sum, ownership) => {
      return sum + ownership.tokenAmount * ownership.property.pricePerToken;
    }, 0);

    // Get transaction history
    const transactions = await prisma.transaction.findMany({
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
}
