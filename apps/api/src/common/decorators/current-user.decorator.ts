import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { User } from "@prisma/client";

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext): User | undefined => {
  const request = context.switchToHttp().getRequest();
  return request.user;
});
