import { Module } from '@nestjs/common'
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm'
import { resolve } from 'node:path'
import { AssetsModule } from './assets/assets.module'
import { AuthModule } from './auth/auth.module'
import { env } from './common/env'
import { ConfigModule } from './config/config.module'
import { AdminUserEntity } from './database/entities/admin-user.entity'
import { AssetEntity } from './database/entities/asset.entity'
import { AuditLogEntity } from './database/entities/audit-log.entity'
import { HomepageConfigCurrentEntity } from './database/entities/homepage-config-current.entity'
import { HomepageConfigVersionEntity } from './database/entities/homepage-config-version.entity'

const entities = [
  AdminUserEntity,
  HomepageConfigVersionEntity,
  HomepageConfigCurrentEntity,
  AssetEntity,
  AuditLogEntity
]

const dbConfig: TypeOrmModuleOptions =
  env.DB_TYPE === 'sqlite'
    ? {
        type: 'sqlite',
        database: resolve(env.SQLITE_PATH),
        synchronize: true,
        logging: false,
        entities
      }
    : {
        type: 'mysql',
        host: env.MYSQL_HOST,
        port: env.MYSQL_PORT,
        username: env.MYSQL_USER,
        password: env.MYSQL_PASSWORD,
        database: env.MYSQL_DATABASE,
        synchronize: env.MYSQL_SYNC,
        logging: false,
        entities
      }

@Module({
  imports: [
    TypeOrmModule.forRoot(dbConfig),
    AuthModule,
    ConfigModule,
    AssetsModule
  ]
})
export class AppModule {}
