import { Controller, Get, Req } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";

@Controller("me")
export class MeController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  async getMe(@Req() request: { headers: Record<string, string | undefined> }) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"]);
    return { success: true, data: user };
  }
}
