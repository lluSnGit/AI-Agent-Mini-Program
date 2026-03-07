import { IsNotEmpty, IsObject, IsOptional, IsString, MaxLength } from 'class-validator'

export class PublishHomepageConfigDto {
  @IsObject()
  @IsNotEmpty()
  config!: Record<string, unknown>

  @IsOptional()
  @IsString()
  @MaxLength(255)
  publishNote?: string
}
