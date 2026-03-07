import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity({ name: 'homepage_config_versions' })
export class HomepageConfigVersionEntity {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: 'varchar', length: 64, unique: true })
  versionId!: string

  @Column({ type: 'varchar', length: 32 })
  schemaVersion!: string

  @Column({ type: 'json' })
  configJson!: unknown

  @Column({ type: 'varchar', length: 128 })
  configHash!: string

  @Column({ type: 'varchar', length: 64, nullable: true })
  publishedBy!: string | null

  @Column({ type: 'varchar', length: 255, nullable: true })
  publishNote!: string | null

  @CreateDateColumn({ type: 'datetime' })
  createdAt!: Date
}
