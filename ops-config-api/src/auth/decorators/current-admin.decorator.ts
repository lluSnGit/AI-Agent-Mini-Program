import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { AuthenticatedAdmin } from '../interfaces'

export const CurrentAdmin = createParamDecorator((_: unknown, context: ExecutionContext): AuthenticatedAdmin | null => {
  const request = context.switchToHttp().getRequest()
  return request.user ?? null
})
