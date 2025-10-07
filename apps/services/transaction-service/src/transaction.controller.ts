import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TransactionService } from './transaction.service';

@Controller()
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @MessagePattern({ cmd: 'get-transaction' })
  async getTransaction(data: { transactionId: string }) {
    return this.transactionService.getTransactionById(data.transactionId);
  }

  @MessagePattern({ cmd: 'get-user-transactions' })
  async getUserTransactions(data: { userId: string; page?: number; limit?: number }) {
    return this.transactionService.getUserTransactions(
      data.userId,
      data.page || 1,
      data.limit || 20
    );
  }

  @MessagePattern({ cmd: 'get-property-transactions' })
  async getPropertyTransactions(data: { propertyId: string; page?: number; limit?: number }) {
    return this.transactionService.getPropertyTransactions(
      data.propertyId,
      data.page || 1,
      data.limit || 20
    );
  }

  @MessagePattern({ cmd: 'purchase-tokens' })
  async purchaseTokens(data: any) {
    return this.transactionService.purchaseTokens(data);
  }

  @MessagePattern({ cmd: 'transfer-tokens' })
  async transferTokens(data: any) {
    return this.transactionService.transferTokens(data);
  }

  @MessagePattern({ cmd: 'verify-transaction' })
  async verifyTransaction(data: { transactionId: string }) {
    return this.transactionService.verifyTransaction(data.transactionId);
  }
}
