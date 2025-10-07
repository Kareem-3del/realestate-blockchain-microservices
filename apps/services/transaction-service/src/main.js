"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const microservices_1 = require("@nestjs/microservices");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
const shared_1 = require("@realstate/shared");
const logger = (0, shared_1.createLogger)('Transaction-Service');
async function bootstrap() {
    try {
        const port = parseInt(process.env.PORT || '3004');
        const app = await core_1.NestFactory.createMicroservice(app_module_1.AppModule, {
            transport: microservices_1.Transport.TCP,
            options: {
                host: '0.0.0.0',
                port,
            },
            logger: false,
        });
        app.useGlobalPipes(new common_1.ValidationPipe({
            transform: true,
            whitelist: true,
            forbidNonWhitelisted: true,
        }));
        await app.listen();
        logger.info('Transaction Service started successfully', { port });
    }
    catch (error) {
        logger.error('Failed to start Transaction Service', error);
        process.exit(1);
    }
}
bootstrap();
//# sourceMappingURL=main.js.map