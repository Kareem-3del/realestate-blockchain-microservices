import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { UserService } from './user.service';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern({ cmd: 'get-user' })
  async getUser(data: { userId: string }) {
    return this.userService.getUserById(data.userId);
  }

  @MessagePattern({ cmd: 'get-user-by-email' })
  async getUserByEmail(data: { email: string }) {
    return this.userService.getUserByEmail(data.email);
  }

  @MessagePattern({ cmd: 'get-user-by-wallet' })
  async getUserByWallet(data: { walletAddress: string }) {
    return this.userService.getUserByWallet(data.walletAddress);
  }

  @MessagePattern({ cmd: 'update-user' })
  async updateUser(data: { userId: string; [key: string]: any }) {
    return this.userService.updateUser(data.userId, data);
  }

  @MessagePattern({ cmd: 'get-user-properties' })
  async getUserProperties(data: { userId: string }) {
    return this.userService.getUserProperties(data.userId);
  }

  @MessagePattern({ cmd: 'get-user-portfolio' })
  async getUserPortfolio(data: { userId: string }) {
    return this.userService.getUserPortfolio(data.userId);
  }
}
