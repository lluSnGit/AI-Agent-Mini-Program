"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = require("dotenv");
const zod_1 = require("zod");
(0, dotenv_1.config)();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().int().positive().default(3100),
    CORS_ORIGIN: zod_1.z.string().default('*'),
    DB_TYPE: zod_1.z.enum(['mysql', 'sqlite']).default('mysql'),
    SQLITE_PATH: zod_1.z.string().default('ops-config.sqlite'),
    AUTH_MODE: zod_1.z.enum(['jwt', 'local_trust']).default('jwt'),
    MYSQL_HOST: zod_1.z.string().default('127.0.0.1'),
    MYSQL_PORT: zod_1.z.coerce.number().int().positive().default(3306),
    MYSQL_USER: zod_1.z.string().default('root'),
    MYSQL_PASSWORD: zod_1.z.string().default('123456'),
    MYSQL_DATABASE: zod_1.z.string().default('ops_config'),
    MYSQL_SYNC: zod_1.z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
    JWT_SECRET: zod_1.z.string().min(16).default('replace-with-long-random-secret'),
    JWT_EXPIRES_IN: zod_1.z.string().default('12h'),
    ADMIN_USERNAME: zod_1.z.string().default('admin'),
    ADMIN_PASSWORD: zod_1.z.string().min(8).default('ChangeMe123!'),
    ASSET_BASE_URL: zod_1.z.string().url().default('http://localhost:3100/uploads'),
    ASSET_LOCAL_DIR: zod_1.z.string().default('uploads'),
    OSS_ENABLED: zod_1.z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
    OSS_REGION: zod_1.z.string().optional(),
    OSS_BUCKET: zod_1.z.string().optional(),
    OSS_ENDPOINT: zod_1.z.string().optional(),
    OSS_ACCESS_KEY_ID: zod_1.z.string().optional(),
    OSS_ACCESS_KEY_SECRET: zod_1.z.string().optional()
});
exports.env = envSchema.parse(process.env);
//# sourceMappingURL=env.js.map