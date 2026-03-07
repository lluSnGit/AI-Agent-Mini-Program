import { IsOptional, IsString, MaxLength } from 'class-validator'

export class UploadAssetDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  folder?: string
}
