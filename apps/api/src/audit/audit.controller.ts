import { Controller, Get, Query, Req } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuthService } from "../auth/auth.service";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthenticatedRequest } from "../common/types/authenticated-request";
import { AuditService } from "./audit.service";

@Controller("audit-logs")
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @Roles(UserRole.admin)
  async list(@Req() request: AuthenticatedRequest, @Query("page") page = "1", @Query("pageSize") pageSize = "20") {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    const result = await this.auditService.list(Number(page), Number(pageSize));
    return { success: true, data: result };
  }
}
