import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@ApiTags('Properties')
@Controller('properties')
export class PropertiesController {
  constructor(@Inject('PROPERTY_SERVICE') private propertyService: ClientProxy) {}

  @Get('marketplace')
  @ApiOperation({ summary: 'Get all marketplace properties' })
  async getMarketplace(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    return firstValueFrom(
      this.propertyService.send({ cmd: 'get-marketplace' }, { page, limit })
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get property by ID' })
  async getPropertyById(@Param('id') id: string) {
    return firstValueFrom(this.propertyService.send({ cmd: 'get-property' }, { propertyId: id }));
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'PROPERTY_OWNER')
  @ApiOperation({ summary: 'Create new property' })
  async createProperty(@CurrentUser() user: any, @Body() propertyData: any) {
    return firstValueFrom(
      this.propertyService.send({ cmd: 'create-property' }, { ownerId: user.userId, ...propertyData })
    );
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'PROPERTY_OWNER')
  @ApiOperation({ summary: 'Update property' })
  async updateProperty(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateData: any
  ) {
    return firstValueFrom(
      this.propertyService.send(
        { cmd: 'update-property' },
        { propertyId: id, userId: user.userId, ...updateData }
      )
    );
  }

  @Post(':id/tokenize')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'PROPERTY_OWNER')
  @ApiOperation({ summary: 'Tokenize property' })
  async tokenizeProperty(@Param('id') id: string, @CurrentUser() user: any) {
    return firstValueFrom(
      this.propertyService.send({ cmd: 'tokenize-property' }, { propertyId: id, userId: user.userId })
    );
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete property' })
  async deleteProperty(@Param('id') id: string) {
    return firstValueFrom(
      this.propertyService.send({ cmd: 'delete-property' }, { propertyId: id })
    );
  }
}
