import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "../users/users.service";

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async resolveMockUser(email?: string) {
    // TODO: replace mocked header auth with OIDC/SSO integration.
    if (!email) {
      return this.usersService.findByEmail("viewer@example.com");
    }

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException("Unknown mock user");
    }
    return user;
  }
}
