import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuthService } from "../auth/auth.service";
import { AuditAction } from "../common/decorators/audit-action.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthenticatedRequest } from "../common/types/authenticated-request";
import { ReviewActionDto } from "./dto/review-action.dto";
import { ReviewsService } from "./reviews.service";

@Controller("reviews")
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService,
  ) {}

  @Get("pending")
  @Roles(UserRole.reviewer)
  async pending(@Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.reviewsService.pending() };
  }

  @Post(":skillVersionId/approve")
  @Roles(UserRole.reviewer)
  @AuditAction("review.approved", "skill_version")
  async approve(
    @Param("skillVersionId") skillVersionId: string,
    @Body() body: ReviewActionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    request.user = user;
    return { success: true, data: await this.reviewsService.approve(skillVersionId, user.id, body.comment) };
  }

  @Post(":skillVersionId/reject")
  @Roles(UserRole.reviewer)
  @AuditAction("review.rejected", "skill_version")
  async reject(
    @Param("skillVersionId") skillVersionId: string,
    @Body() body: ReviewActionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    request.user = user;
    return { success: true, data: await this.reviewsService.reject(skillVersionId, user.id, body.comment) };
  }
}
