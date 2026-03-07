import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator'

export class RollbackHomepageConfigDto {
  @IsString()
  @IsNotEmpty()
  versionId!: string

  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string
}
