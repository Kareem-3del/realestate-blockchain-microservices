import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class WalletAuthDto {
  @ApiProperty({ example: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb' })
  @IsString()
  walletAddress: string;

  @ApiProperty({ example: '0x1234567890abcdef...' })
  @IsString()
  signature: string;

  @ApiProperty({ example: 'Sign this message to authenticate' })
  @IsString()
  message: string;
}
