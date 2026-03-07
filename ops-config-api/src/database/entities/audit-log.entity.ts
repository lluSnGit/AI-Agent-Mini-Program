import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity({ name: 'audit_logs' })
export class AuditLogEntity {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: 'varchar', length: 64 })
  action!: string

  @Column({ type: 'varchar', length: 64, nullable: true })
  actorId!: string | null

  @Column({ type: 'json', nullable: true })
  payload!: unknown

  @CreateDateColumn({ type: 'datetime' })
  createdAt!: Date
}
