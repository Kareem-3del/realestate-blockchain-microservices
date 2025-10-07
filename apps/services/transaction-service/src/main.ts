import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { createLogger } from '@realstate/shared';

const logger = createLogger('Transaction-Service');

async function bootstrap() {
  try {
    const port = parseInt(process.env.PORT || '3004');
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port,
      },
      logger: false,
    });

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    await app.listen();
    logger.info('Transaction Service started successfully', { port });
  } catch (error) {
    logger.error('Failed to start Transaction Service', error);
    process.exit(1);
  }
}

bootstrap();
