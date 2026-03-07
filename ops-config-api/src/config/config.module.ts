import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuditService } from '../audit/audit.service'
import { AuditLogEntity } from '../database/entities/audit-log.entity'
import { HomepageConfigCurrentEntity } from '../database/entities/homepage-config-current.entity'
import { HomepageConfigVersionEntity } from '../database/entities/homepage-config-version.entity'
import { ConfigAdminController } from './config.admin.controller'
import { ConfigPublicController } from './config.public.controller'
import { ConfigService } from './config.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      HomepageConfigVersionEntity,
      HomepageConfigCurrentEntity,
      AuditLogEntity
    ])
  ],
  providers: [ConfigService, AuditService],
  controllers: [ConfigAdminController, ConfigPublicController],
  exports: [ConfigService]
})
export class ConfigModule {}
