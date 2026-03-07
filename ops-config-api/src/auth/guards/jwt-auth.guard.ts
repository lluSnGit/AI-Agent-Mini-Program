import { ExecutionContext, Injectable } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { env } from '../../common/env'

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    if (env.AUTH_MODE === 'local_trust') {
      const request = context.switchToHttp().getRequest()
      request.user = {
        id: 'local',
        username: 'local-admin',
        displayName: 'Local Admin'
      }
      return true
    }

    return super.canActivate(context)
  }
}
