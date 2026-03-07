import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { Repository } from 'typeorm'
import { env } from '../common/env'
import { AssetEntity } from '../database/entities/asset.entity'

function buildOssClientIfEnabled() {
  if (!env.OSS_ENABLED) {
    return null
  }

  if (!env.OSS_REGION || !env.OSS_BUCKET || !env.OSS_ACCESS_KEY_ID || !env.OSS_ACCESS_KEY_SECRET) {
    throw new BadRequestException('OSS configuration is incomplete')
  }

  const OSS = require('ali-oss')

  return new OSS({
    region: env.OSS_REGION,
    bucket: env.OSS_BUCKET,
    endpoint: env.OSS_ENDPOINT || undefined,
    accessKeyId: env.OSS_ACCESS_KEY_ID,
    accessKeySecret: env.OSS_ACCESS_KEY_SECRET
  })
}

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(AssetEntity)
    private readonly assetRepo: Repository<AssetEntity>
  ) {}

  async upload(file: Express.Multer.File, folder = 'homepage', actorId: string | null = null) {
    if (!file) {
      throw new BadRequestException('请上传文件')
    }

    const fileHash = createHash('sha256').update(file.buffer).digest('hex')
    const extension = extname(file.originalname) || '.png'
    const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '') || 'homepage'
    const fileName = `${randomUUID()}${extension}`
    const storageKey = `${safeFolder}/${fileName}`
    const assetLocalRoot = resolve(process.cwd(), env.ASSET_LOCAL_DIR)
    let url: string

    const ossClient = buildOssClientIfEnabled()
    if (ossClient) {
      const result = await ossClient.put(storageKey, file.buffer, {
        headers: {
          'Content-Type': file.mimetype
        }
      })
      url = result.url
    } else {
      const targetPath = resolve(assetLocalRoot, storageKey)
      await mkdir(resolve(assetLocalRoot, safeFolder), { recursive: true })
      await writeFile(targetPath, file.buffer)

      url = `${env.ASSET_BASE_URL.replace(/\/$/, '')}/${storageKey}`
    }

    const record = await this.assetRepo.save({
      url,
      storageKey,
      fileHash,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: actorId
    })

    return {
      id: record.id,
      url: record.url,
      storageKey: record.storageKey,
      mimeType: record.mimeType,
      size: record.size,
      createdAt: record.createdAt
    }
  }
}
