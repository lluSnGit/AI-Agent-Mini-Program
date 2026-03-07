import { Controller, Get, NotFoundException, Req, Res } from '@nestjs/common'
import { Request, Response } from 'express'
import { ConfigService } from './config.service'

@Controller('/v1/public/config/homepage')
export class ConfigPublicController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  async getConfig(@Req() req: Request, @Res() res: Response) {
    const result = await this.configService.getPublicConfig()
    if (!result) {
      throw new NotFoundException('暂无配置')
    }

    const ifNoneMatch = req.headers['if-none-match']
    if (ifNoneMatch && ifNoneMatch === result.etag) {
      res.status(304).send()
      return
    }

    res.setHeader('ETag', result.etag)
    res.setHeader('Cache-Control', 'no-cache')
    res.json({
      schemaVersion: result.schemaVersion,
      versionId: result.versionId,
      publishedAt: result.publishedAt,
      config: result.config
    })
  }
}
