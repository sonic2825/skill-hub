import { Controller, Get, Req } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { AuthenticatedRequest } from "../common/types/authenticated-request";

@Controller("me")
export class MeController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  async getMe(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: user };
  }
}
