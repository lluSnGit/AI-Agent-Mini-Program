"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const express_1 = __importDefault(require("express"));
const node_path_1 = require("node:path");
const app_module_1 = require("./app.module");
const env_1 = require("./common/env");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true
    }));
    app.enableCors({ origin: env_1.env.CORS_ORIGIN === '*' ? true : env_1.env.CORS_ORIGIN.split(',') });
    app.use('/uploads', express_1.default.static((0, node_path_1.resolve)(process.cwd(), env_1.env.ASSET_LOCAL_DIR)));
    await app.listen(env_1.env.PORT);
    // eslint-disable-next-line no-console
    console.log(`ops-config-api running at http://localhost:${env_1.env.PORT}`);
}
bootstrap().catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=main.js.map