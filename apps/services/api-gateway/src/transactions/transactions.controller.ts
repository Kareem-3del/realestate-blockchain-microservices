import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@ApiTags('Transactions')
@ApiBearerAuth()
@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(@Inject('TRANSACTION_SERVICE') private transactionService: ClientProxy) {}

  @Get('my-transactions')
  @ApiOperation({ summary: 'Get current user transactions' })
  async getMyTransactions(
    @CurrentUser() user: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    return firstValueFrom(
      this.transactionService.send(
        { cmd: 'get-user-transactions' },
        { userId: user.userId, page, limit }
      )
    );
  }

  @Get('property/:propertyId')
  @ApiOperation({ summary: 'Get transactions by property' })
  async getPropertyTransactions(
    @Param('propertyId') propertyId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    return firstValueFrom(
      this.transactionService.send(
        { cmd: 'get-property-transactions' },
        { propertyId, page, limit }
      )
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  async getTransactionById(@Param('id') id: string) {
    return firstValueFrom(
      this.transactionService.send({ cmd: 'get-transaction' }, { transactionId: id })
    );
  }

  @Post('purchase')
  @ApiOperation({ summary: 'Purchase property tokens' })
  async purchaseTokens(@CurrentUser() user: any, @Body() purchaseData: any) {
    return firstValueFrom(
      this.transactionService.send(
        { cmd: 'purchase-tokens' },
        { userId: user.userId, ...purchaseData }
      )
    );
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer property tokens' })
  async transferTokens(@CurrentUser() user: any, @Body() transferData: any) {
    return firstValueFrom(
      this.transactionService.send(
        { cmd: 'transfer-tokens' },
        { fromUserId: user.userId, ...transferData }
      )
    );
  }
}
