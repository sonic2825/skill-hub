import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { User } from "@prisma/client";
import { AuthenticatedRequest } from "../types/authenticated-request";

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext): User | undefined => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  return request.user;
});
