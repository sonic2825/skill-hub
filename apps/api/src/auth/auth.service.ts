import { Injectable, UnauthorizedException } from "@nestjs/common";
import { User } from "@prisma/client";
import { UsersService } from "../users/users.service";

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async resolveMockUser(email?: string): Promise<User> {
    // TODO: replace mocked header auth with OIDC/SSO integration.
    if (!email) {
      const fallbackUser = await this.usersService.findByEmail("viewer@example.com");
      if (!fallbackUser) {
        throw new UnauthorizedException("Default mock user is not seeded");
      }
      return fallbackUser;
    }

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException("Unknown mock user");
    }
    return user;
  }
}
