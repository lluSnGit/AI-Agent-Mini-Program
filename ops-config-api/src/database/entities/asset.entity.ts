import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity({ name: 'assets' })
export class AssetEntity {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: 'text' })
  url!: string

  @Column({ type: 'varchar', length: 255 })
  storageKey!: string

  @Column({ type: 'varchar', length: 128 })
  fileHash!: string

  @Column({ type: 'varchar', length: 128 })
  mimeType!: string

  @Column({ type: 'int' })
  size!: number

  @Column({ type: 'varchar', length: 64, nullable: true })
  uploadedBy!: string | null

  @CreateDateColumn({ type: 'datetime' })
  createdAt!: Date
}
