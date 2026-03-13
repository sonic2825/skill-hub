import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { UserRole } from "@prisma/client";
import { AuthService } from "../auth/auth.service";
import { AuditAction } from "../common/decorators/audit-action.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthenticatedRequest } from "../common/types/authenticated-request";
import { ListSkillsDto } from "./dto/list-skills.dto";
import { SkillsService } from "./skills.service";

const uploadLimit = Number(process.env.MAX_UPLOAD_SIZE_MB ?? 10) * 1024 * 1024;

@Controller()
export class SkillsController {
  constructor(
    private readonly skillsService: SkillsService,
    private readonly authService: AuthService,
  ) {}

  @Get("skills")
  async list(@Query() query: ListSkillsDto, @Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.skillsService.list(query) };
  }

  @Get("skills/:slug")
  async getOne(@Param("slug") slug: string, @Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.skillsService.findBySlug(slug) };
  }

  @Get("skills/:slug/versions")
  async versions(@Param("slug") slug: string, @Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.skillsService.findVersions(slug) };
  }

  @Get("skills/:slug/versions/:version")
  async version(@Param("slug") slug: string, @Param("version") version: string, @Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.skillsService.findVersion(slug, version) };
  }

  @Get("skills/:slug/download")
  @AuditAction("skill.downloaded", "skill")
  async download(@Param("slug") slug: string, @Req() request: AuthenticatedRequest) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    request.user = user;
    return { success: true, data: await this.skillsService.download(slug, user) };
  }

  @Post("skills")
  @Roles(UserRole.developer)
  @AuditAction("skill.uploaded", "skill")
  @UseInterceptors(
    FileInterceptor("bundle", {
      storage: memoryStorage(),
      limits: { fileSize: uploadLimit },
    }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Req() request: AuthenticatedRequest,
  ) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    request.user = user;
    return { success: true, data: await this.skillsService.uploadNewSkill(file, user) };
  }

  @Post("skills/:slug/versions")
  @Roles(UserRole.developer)
  @AuditAction("skill.version_uploaded", "skill_version")
  @UseInterceptors(
    FileInterceptor("bundle", {
      storage: memoryStorage(),
      limits: { fileSize: uploadLimit },
    }),
  )
  async createVersion(
    @Param("slug") slug: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() request: AuthenticatedRequest,
  ) {
    const user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    request.user = user;
    return { success: true, data: await this.skillsService.uploadVersion(slug, file, user) };
  }

  @Get("tags")
  async tags(@Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.skillsService.tags() };
  }
}
