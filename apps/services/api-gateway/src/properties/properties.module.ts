import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { PropertiesController } from './properties.controller';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'PROPERTY_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('PROPERTY_SERVICE_HOST') || 'localhost',
            port: configService.get('PROPERTY_SERVICE_PORT') || 3003,
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [PropertiesController],
})
export class PropertiesModule {}
