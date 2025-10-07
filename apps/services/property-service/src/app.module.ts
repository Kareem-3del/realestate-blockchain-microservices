import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PropertyController } from './property.controller';
import { PropertyService } from './property.service';
import { BlockchainService } from './blockchain.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
  ],
  controllers: [PropertyController],
  providers: [PropertyService, BlockchainService],
})
export class AppModule {}
