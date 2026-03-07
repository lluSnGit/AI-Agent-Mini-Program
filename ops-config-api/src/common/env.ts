import { config as loadDotEnv } from 'dotenv'
import { z } from 'zod'

loadDotEnv()

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3100),
  CORS_ORIGIN: z.string().default('*'),
  DB_TYPE: z.enum(['mysql', 'sqlite']).default('mysql'),
  SQLITE_PATH: z.string().default('ops-config.sqlite'),
  AUTH_MODE: z.enum(['jwt', 'local_trust']).default('jwt'),
  MYSQL_HOST: z.string().default('127.0.0.1'),
  MYSQL_PORT: z.coerce.number().int().positive().default(3306),
  MYSQL_USER: z.string().default('root'),
  MYSQL_PASSWORD: z.string().default('123456'),
  MYSQL_DATABASE: z.string().default('ops_config'),
  MYSQL_SYNC: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  JWT_SECRET: z.string().min(16).default('replace-with-long-random-secret'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  ADMIN_USERNAME: z.string().default('admin'),
  ADMIN_PASSWORD: z.string().min(8).default('ChangeMe123!'),
  ASSET_BASE_URL: z.string().url().default('http://localhost:3100/uploads'),
  ASSET_LOCAL_DIR: z.string().default('uploads'),
  OSS_ENABLED: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  OSS_REGION: z.string().optional(),
  OSS_BUCKET: z.string().optional(),
  OSS_ENDPOINT: z.string().optional(),
  OSS_ACCESS_KEY_ID: z.string().optional(),
  OSS_ACCESS_KEY_SECRET: z.string().optional()
})

export type EnvConfig = z.infer<typeof envSchema>

export const env = envSchema.parse(process.env)
