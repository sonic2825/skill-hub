import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { AuthService } from "../auth.service";

@Injectable()
export class MockAuthMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) {}

  async use(request: Request & { user?: unknown }, _: Response, next: NextFunction) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    next();
  }
}
