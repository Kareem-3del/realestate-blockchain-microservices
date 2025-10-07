import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { BlockchainService } from './blockchain.service';
import { EventListenerService } from './event-listener.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
  ],
  controllers: [TransactionController],
  providers: [TransactionService, BlockchainService, EventListenerService],
})
export class AppModule {}
