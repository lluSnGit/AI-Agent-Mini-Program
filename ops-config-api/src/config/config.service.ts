import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { createHash, randomUUID } from 'node:crypto'
import { DataSource, Repository } from 'typeorm'
import { AuditService } from '../audit/audit.service'
import { HomepageConfigCurrentEntity } from '../database/entities/homepage-config-current.entity'
import { HomepageConfigVersionEntity } from '../database/entities/homepage-config-version.entity'
import { defaultHomepageConfig } from './schemas/default-homepage-config'
import { HomePageConfigV1 } from './schemas/homepage-config.types'
import { validateAndNormalizeHomepageConfig } from './schemas/homepage-config.schema'

@Injectable()
export class ConfigService implements OnModuleInit {
  constructor(
    private readonly dataSource: DataSource,
    private readonly auditService: AuditService,
    @InjectRepository(HomepageConfigVersionEntity)
    private readonly versionRepo: Repository<HomepageConfigVersionEntity>,
    @InjectRepository(HomepageConfigCurrentEntity)
    private readonly currentRepo: Repository<HomepageConfigCurrentEntity>
  ) {}

  async onModuleInit(): Promise<void> {
    const current = await this.currentRepo.findOne({ where: { id: 1 } })
    if (current) {
      return
    }

    await this.publish(defaultHomepageConfig, null, 'system-initial-seed')
  }

  private hashConfig(config: HomePageConfigV1): string {
    return createHash('sha256').update(JSON.stringify(config)).digest('hex')
  }

  private async getCurrentVersionEntity(): Promise<HomepageConfigVersionEntity | null> {
    const current = await this.currentRepo.findOne({ where: { id: 1 } })
    if (!current) {
      return null
    }

    return this.versionRepo.findOne({ where: { versionId: current.versionId } })
  }

  async getCurrentConfig() {
    const version = await this.getCurrentVersionEntity()
    if (!version) {
      return null
    }

    return {
      versionId: version.versionId,
      configHash: version.configHash,
      schemaVersion: version.schemaVersion,
      config: version.configJson as HomePageConfigV1,
      publishedAt: version.createdAt
    }
  }

  async getPublicConfig() {
    const current = await this.getCurrentConfig()
    if (!current) {
      return null
    }

    return {
      etag: `W/\"${current.configHash}\"`,
      config: current.config,
      versionId: current.versionId,
      schemaVersion: current.schemaVersion,
      publishedAt: current.publishedAt
    }
  }

  async publish(rawConfig: unknown, actorId: string | null, publishNote?: string) {
    let validated: HomePageConfigV1
    try {
      validated = validateAndNormalizeHomepageConfig(rawConfig)
    } catch (error) {
      throw new BadRequestException({
        message: '配置结构不合法',
        detail: error
      })
    }

    const nowIso = new Date().toISOString()
    const versionId = randomUUID()
    const config: HomePageConfigV1 = {
      ...validated,
      configVersion: versionId,
      updatedAt: nowIso
    }
    const configHash = this.hashConfig(config)

    await this.dataSource.transaction(async (transactionManager) => {
      await transactionManager.getRepository(HomepageConfigVersionEntity).save({
        versionId,
        schemaVersion: config.schemaVersion,
        configJson: config,
        configHash,
        publishedBy: actorId,
        publishNote: publishNote ?? null
      })

      await transactionManager.getRepository(HomepageConfigCurrentEntity).upsert(
        {
          id: 1,
          versionId
        },
        ['id']
      )
    })

    await this.auditService.write('CONFIG_PUBLISH', actorId, {
      versionId,
      configHash,
      publishNote: publishNote ?? null
    })

    return {
      versionId,
      configHash,
      schemaVersion: config.schemaVersion,
      config,
      publishedAt: nowIso
    }
  }

  async listVersions(limit: number) {
    const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20
    const versions = await this.versionRepo.find({
      order: { createdAt: 'DESC' },
      take: safeLimit
    })

    const current = await this.currentRepo.findOne({ where: { id: 1 } })

    return versions.map((item) => ({
      versionId: item.versionId,
      schemaVersion: item.schemaVersion,
      configHash: item.configHash,
      publishNote: item.publishNote,
      publishedBy: item.publishedBy,
      createdAt: item.createdAt,
      isCurrent: current?.versionId === item.versionId
    }))
  }

  async rollback(versionId: string, actorId: string | null, reason?: string) {
    const target = await this.versionRepo.findOne({ where: { versionId } })
    if (!target) {
      throw new NotFoundException('版本不存在')
    }

    await this.currentRepo.upsert(
      {
        id: 1,
        versionId
      },
      ['id']
    )

    await this.auditService.write('CONFIG_ROLLBACK', actorId, {
      versionId,
      reason: reason ?? null
    })

    return {
      versionId,
      configHash: target.configHash,
      schemaVersion: target.schemaVersion,
      config: target.configJson,
      publishedAt: target.createdAt
    }
  }
}
