import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AuditLogEntity } from '../database/entities/audit-log.entity'

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditLogRepo: Repository<AuditLogEntity>
  ) {}

  async write(action: string, actorId: string | null, payload?: unknown): Promise<void> {
    await this.auditLogRepo.save({
      action,
      actorId,
      payload: payload ?? null
    })
  }
}
