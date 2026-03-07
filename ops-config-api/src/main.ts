import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import express from 'express'
import { resolve } from 'node:path'
import { AppModule } from './app.module'
import { env } from './common/env'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  )

  app.enableCors({ origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',') })

  app.use('/uploads', express.static(resolve(process.cwd(), env.ASSET_LOCAL_DIR)))

  await app.listen(env.PORT)
  // eslint-disable-next-line no-console
  console.log(`ops-config-api running at http://localhost:${env.PORT}`)
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error)
  process.exit(1)
})
