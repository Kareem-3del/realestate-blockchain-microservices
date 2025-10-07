import { z } from 'zod';

export enum TransactionType {
  PURCHASE = 'PURCHASE',
  TRANSFER = 'TRANSFER',
  SALE = 'SALE',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export const TransactionSchema = z.object({
  id: z.string().uuid(),
  type: z.nativeEnum(TransactionType),
  status: z.nativeEnum(TransactionStatus),
  propertyId: z.string().uuid(),
  fromUserId: z.string().uuid().optional(),
  toUserId: z.string().uuid(),
  tokenAmount: z.number().int().positive(),
  pricePerToken: z.number().positive(),
  totalPrice: z.number().positive(),
  transactionHash: z.string().optional(),
  blockNumber: z.number().int().optional(),
  fromAddress: z.string().optional(),
  toAddress: z.string(),
  gasUsed: z.string().optional(),
  gasFee: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  completedAt: z.date().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;

export const CreateTransactionSchema = TransactionSchema.omit({
  id: true,
  status: true,
  transactionHash: true,
  blockNumber: true,
  gasUsed: true,
  gasFee: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export type CreateTransaction = z.infer<typeof CreateTransactionSchema>;

export const UpdateTransactionSchema = z.object({
  status: z.nativeEnum(TransactionStatus).optional(),
  transactionHash: z.string().optional(),
  blockNumber: z.number().int().optional(),
  gasUsed: z.string().optional(),
  gasFee: z.string().optional(),
  completedAt: z.date().optional(),
});

export type UpdateTransaction = z.infer<typeof UpdateTransactionSchema>;
