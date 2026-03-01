import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    
    if (!request.user) {
      throw new UnauthorizedException('User not authenticated');
    }

    if (data) {
      if (!request.user[data]) {
        throw new UnauthorizedException(`User property ${data} not found`);
      }
      return request.user[data];
    }
    return request.user;
  },
);
