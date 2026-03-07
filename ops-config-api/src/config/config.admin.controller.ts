import { Body, Controller, Get, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common'
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AuthenticatedAdmin } from '../auth/interfaces'
import { PublishHomepageConfigDto } from './dto/publish-homepage-config.dto'
import { RollbackHomepageConfigDto } from './dto/rollback-homepage-config.dto'
import { ConfigService } from './config.service'

@UseGuards(JwtAuthGuard)
@Controller('/v1/admin/config/homepage')
export class ConfigAdminController {
  constructor(private readonly configService: ConfigService) {}

  @Get('/current')
  async getCurrent() {
    return this.configService.getCurrentConfig()
  }

  @Put('/publish')
  async publish(
    @Body() body: PublishHomepageConfigDto,
    @CurrentAdmin() admin: AuthenticatedAdmin
  ) {
    return this.configService.publish(body.config, admin?.id ?? null, body.publishNote)
  }

  @Get('/versions')
  async versions(@Query('limit', new ParseIntPipe({ optional: true })) limit = 20) {
    return this.configService.listVersions(limit)
  }

  @Post('/rollback')
  async rollback(
    @Body() body: RollbackHomepageConfigDto,
    @CurrentAdmin() admin: AuthenticatedAdmin
  ) {
    return this.configService.rollback(body.versionId, admin?.id ?? null, body.reason)
  }
}
