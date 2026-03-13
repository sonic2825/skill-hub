import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Response } from "express";
import { AuthService } from "../auth.service";
import { AuthenticatedRequest } from "../../common/types/authenticated-request";

@Injectable()
export class MockAuthMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) {}

  async use(request: AuthenticatedRequest, _: Response, next: NextFunction) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    next();
  }
}
