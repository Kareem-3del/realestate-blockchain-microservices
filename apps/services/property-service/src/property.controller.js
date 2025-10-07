"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const property_service_1 = require("./property.service");
let PropertyController = class PropertyController {
    constructor(propertyService) {
        this.propertyService = propertyService;
    }
    async getProperty(data) {
        return this.propertyService.getPropertyById(data.propertyId);
    }
    async getMarketplace(data) {
        return this.propertyService.getMarketplace(data.page || 1, data.limit || 20);
    }
    async createProperty(data) {
        return this.propertyService.createProperty(data);
    }
    async updateProperty(data) {
        return this.propertyService.updateProperty(data.propertyId, data.userId, data);
    }
    async deleteProperty(data) {
        return this.propertyService.deleteProperty(data.propertyId);
    }
    async tokenizeProperty(data) {
        return this.propertyService.tokenizeProperty(data.propertyId, data.userId);
    }
    async approveProperty(data) {
        return this.propertyService.approveProperty(data.propertyId);
    }
    async rejectProperty(data) {
        return this.propertyService.rejectProperty(data.propertyId, data.reason);
    }
};
exports.PropertyController = PropertyController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "getProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-marketplace' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "getMarketplace", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "createProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "updateProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "deleteProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'tokenize-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "tokenizeProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'approve-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "approveProperty", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'reject-property' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PropertyController.prototype, "rejectProperty", null);
exports.PropertyController = PropertyController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [property_service_1.PropertyService])
], PropertyController);
//# sourceMappingURL=property.controller.js.map