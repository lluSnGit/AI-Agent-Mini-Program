import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm'

@Entity({ name: 'homepage_config_current' })
export class HomepageConfigCurrentEntity {
  @PrimaryColumn({ type: 'int' })
  id!: number

  @Column({ type: 'varchar', length: 64 })
  versionId!: string

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt!: Date
}
