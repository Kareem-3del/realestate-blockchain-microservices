import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'register' })
  async register(data: any) {
    return this.authService.register(data);
  }

  @MessagePattern({ cmd: 'login' })
  async login(data: any) {
    return this.authService.login(data);
  }

  @MessagePattern({ cmd: 'wallet-auth' })
  async walletAuth(data: any) {
    return this.authService.walletAuth(data);
  }

  @MessagePattern({ cmd: 'refresh' })
  async refresh(data: any) {
    return this.authService.refreshToken(data.refreshToken);
  }

  @MessagePattern({ cmd: 'validate-token' })
  async validateToken(data: any) {
    return this.authService.validateToken(data.token);
  }
}
