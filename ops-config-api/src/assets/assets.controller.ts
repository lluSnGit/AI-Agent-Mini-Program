import { Body, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AuthenticatedAdmin } from '../auth/interfaces'
import { UploadAssetDto } from './dto/upload-asset.dto'
import { AssetsService } from './assets.service'

@UseGuards(JwtAuthGuard)
@Controller('/v1/admin/assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post('/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 8 * 1024 * 1024 }
    })
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UploadAssetDto,
    @CurrentAdmin() admin: AuthenticatedAdmin
  ) {
    return this.assetsService.upload(file, body.folder, admin?.id ?? null)
  }
}
