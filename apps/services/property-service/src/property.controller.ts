import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { PropertyService } from './property.service';

@Controller()
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @MessagePattern({ cmd: 'get-property' })
  async getProperty(data: { propertyId: string }) {
    return this.propertyService.getPropertyById(data.propertyId);
  }

  @MessagePattern({ cmd: 'get-marketplace' })
  async getMarketplace(data: { page?: number; limit?: number }) {
    return this.propertyService.getMarketplace(data.page || 1, data.limit || 20);
  }

  @MessagePattern({ cmd: 'create-property' })
  async createProperty(data: any) {
    return this.propertyService.createProperty(data);
  }

  @MessagePattern({ cmd: 'update-property' })
  async updateProperty(data: { propertyId: string; userId: string; [key: string]: any }) {
    return this.propertyService.updateProperty(data.propertyId, data.userId, data);
  }

  @MessagePattern({ cmd: 'delete-property' })
  async deleteProperty(data: { propertyId: string }) {
    return this.propertyService.deleteProperty(data.propertyId);
  }

  @MessagePattern({ cmd: 'tokenize-property' })
  async tokenizeProperty(data: { propertyId: string; userId: string }) {
    return this.propertyService.tokenizeProperty(data.propertyId, data.userId);
  }

  @MessagePattern({ cmd: 'approve-property' })
  async approveProperty(data: { propertyId: string }) {
    return this.propertyService.approveProperty(data.propertyId);
  }

  @MessagePattern({ cmd: 'reject-property' })
  async rejectProperty(data: { propertyId: string; reason?: string }) {
    return this.propertyService.rejectProperty(data.propertyId, data.reason);
  }
}
