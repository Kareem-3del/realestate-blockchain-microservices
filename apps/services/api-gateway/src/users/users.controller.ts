import { Controller, Get, Patch, Body, Param, UseGuards, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(@Inject('USER_SERVICE') private userService: ClientProxy) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user: any) {
    return firstValueFrom(this.userService.send({ cmd: 'get-user' }, { userId: user.userId }));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id') id: string) {
    return firstValueFrom(this.userService.send({ cmd: 'get-user' }, { userId: id }));
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(@CurrentUser() user: any, @Body() updateData: any) {
    return firstValueFrom(
      this.userService.send({ cmd: 'update-user' }, { userId: user.userId, ...updateData })
    );
  }
}
