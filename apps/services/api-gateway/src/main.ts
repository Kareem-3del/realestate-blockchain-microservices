import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createLogger } from '@realstate/shared';

const logger = createLogger('API-Gateway');

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, {
      logger: false,
    });

    // Enable CORS
    app.enableCors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    // Global prefix
    app.setGlobalPrefix('api/v1');

    // Swagger documentation
    const config = new DocumentBuilder()
      .setTitle('Real Estate Tokenization API')
      .setDescription('API for tokenized real estate platform')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);

    logger.info(`API Gateway started successfully`, {
      port,
      url: `http://localhost:${port}`,
      docs: `http://localhost:${port}/api/docs`,
    });
  } catch (error) {
    logger.error('Failed to start API Gateway', error);
    process.exit(1);
  }
}

bootstrap();
