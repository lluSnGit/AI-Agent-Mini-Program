import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import { compareSync, hashSync } from 'bcryptjs'
import { Repository } from 'typeorm'
import { env } from '../common/env'
import { AdminUserEntity } from '../database/entities/admin-user.entity'

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(AdminUserEntity)
    private readonly adminUserRepo: Repository<AdminUserEntity>,
    private readonly jwtService: JwtService
  ) {}

  async onModuleInit(): Promise<void> {
    const existing = await this.adminUserRepo.findOne({ where: { username: env.ADMIN_USERNAME } })
    if (existing) {
      return
    }

    await this.adminUserRepo.save({
      username: env.ADMIN_USERNAME,
      passwordHash: hashSync(env.ADMIN_PASSWORD, 10),
      displayName: '管理员'
    })
  }

  async login(username: string, password: string) {
    const admin = await this.adminUserRepo.findOne({ where: { username } })
    if (!admin || !compareSync(password, admin.passwordHash)) {
      throw new UnauthorizedException('账号或密码错误')
    }

    const accessToken = await this.jwtService.signAsync({
      sub: String(admin.id),
      username: admin.username
    })

    return {
      accessToken,
      expiresIn: env.JWT_EXPIRES_IN,
      admin: {
        id: String(admin.id),
        username: admin.username,
        displayName: admin.displayName
      }
    }
  }
}
