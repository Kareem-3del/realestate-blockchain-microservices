import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { prisma, PropertyStatus } from '@realstate/database';
import { BlockchainService } from './blockchain.service';

@Injectable()
export class PropertyService {
  constructor(private blockchainService: BlockchainService) {}

  async getPropertyById(propertyId: string) {
    const property = await prisma.property.findUnique({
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
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  async getMarketplace(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where: {
          status: {
            in: [PropertyStatus.TOKENIZED, PropertyStatus.APPROVED],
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
      prisma.property.count({
        where: {
          status: {
            in: [PropertyStatus.TOKENIZED, PropertyStatus.APPROVED],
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

  async createProperty(data: any) {
    const { ownerId, ...propertyData } = data;

    // Calculate available tokens (initially equal to total supply)
    const availableTokens = propertyData.totalSupply;

    const property = await prisma.property.create({
      data: {
        ...propertyData,
        availableTokens,
        ownerId,
        status: PropertyStatus.DRAFT,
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

  async updateProperty(propertyId: string, userId: string, updateData: any) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // Check ownership
    if (property.ownerId !== userId) {
      throw new ForbiddenException('You do not have permission to update this property');
    }

    // Don't allow updates if already tokenized
    if (property.status === PropertyStatus.TOKENIZED) {
      throw new BadRequestException('Cannot update tokenized property');
    }

    const { propertyId: _id, userId: _userId, ...data } = updateData;

    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data,
    });

    return updatedProperty;
  }

  async deleteProperty(propertyId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // Don't allow deletion if tokenized
    if (property.status === PropertyStatus.TOKENIZED) {
      throw new BadRequestException('Cannot delete tokenized property');
    }

    await prisma.property.delete({
      where: { id: propertyId },
    });

    return { message: 'Property deleted successfully' };
  }

  async tokenizeProperty(propertyId: string, userId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // Check ownership
    if (property.ownerId !== userId) {
      throw new ForbiddenException('You do not have permission to tokenize this property');
    }

    // Check status
    if (property.status !== PropertyStatus.APPROVED) {
      throw new BadRequestException('Property must be approved before tokenization');
    }

    if (property.contractAddress) {
      throw new BadRequestException('Property is already tokenized');
    }

    // Deploy token contract
    const { contractAddress, tokenSymbol } = await this.blockchainService.deployPropertyToken(
      property
    );

    // Update property with contract details
    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: {
        contractAddress,
        tokenSymbol,
        status: PropertyStatus.TOKENIZED,
      },
    });

    return updatedProperty;
  }

  async approveProperty(propertyId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.status !== PropertyStatus.PENDING_APPROVAL) {
      throw new BadRequestException('Property is not pending approval');
    }

    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.APPROVED,
      },
    });

    return updatedProperty;
  }

  async rejectProperty(propertyId: string, reason?: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.REJECTED,
      },
    });

    return { ...updatedProperty, rejectionReason: reason };
  }
}
