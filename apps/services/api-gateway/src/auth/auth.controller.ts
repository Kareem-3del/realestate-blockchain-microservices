import { Controller, Post, Body, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoginDto, RegisterDto, WalletAuthDto } from './dto';
import { firstValueFrom } from 'rxjs';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(@Inject('AUTH_SERVICE') private authService: ClientProxy) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  async register(@Body() registerDto: RegisterDto) {
    return firstValueFrom(this.authService.send({ cmd: 'register' }, registerDto));
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() loginDto: LoginDto) {
    return firstValueFrom(this.authService.send({ cmd: 'login' }, loginDto));
  }

  @Post('wallet')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate with wallet signature' })
  @ApiResponse({ status: 200, description: 'Wallet authentication successful' })
  async walletAuth(@Body() walletAuthDto: WalletAuthDto) {
    return firstValueFrom(this.authService.send({ cmd: 'wallet-auth' }, walletAuthDto));
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  async refresh(@Body() body: { refreshToken: string }) {
    return firstValueFrom(this.authService.send({ cmd: 'refresh' }, body));
  }
}
