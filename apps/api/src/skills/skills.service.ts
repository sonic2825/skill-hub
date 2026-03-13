import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, ReviewStatus, SkillStatus, User, UserRole } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SearchService } from "../search/search.service";
import { StorageService } from "../storage/storage.service";
import { BundleInspectorService } from "./bundle-inspector.service";
import { ListSkillsDto } from "./dto/list-skills.dto";

@Injectable()
export class SkillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly bundleInspector: BundleInspectorService,
    private readonly searchService: SearchService,
  ) {}

  async list(query: ListSkillsDto) {
    const where: Prisma.SkillWhereInput = {
      status: query.status ? (query.status as SkillStatus) : undefined,
      ownerTeam: query.ownerTeam,
      tags: query.tag
        ? {
            some: {
              tag: {
                name: query.tag,
              },
            },
          }
        : undefined,
      OR: query.q
        ? [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
          ]
        : undefined,
    };

    const orderBy =
      query.sortBy === "downloads"
        ? { downloads: { _count: query.sortOrder } }
        : { [query.sortBy]: query.sortOrder };

    const [items, total] = await Promise.all([
      this.prisma.skill.findMany({
        where,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: {
          ownerUser: true,
          tags: { include: { tag: true } },
          versions: { orderBy: { createdAt: "desc" }, take: 1 },
          _count: { select: { downloads: true, versions: true } },
        },
        orderBy,
      }),
      this.prisma.skill.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async findBySlug(slug: string) {
    const skill = await this.prisma.skill.findUnique({
      where: { slug },
      include: {
        ownerUser: true,
        tags: { include: { tag: true } },
        versions: { orderBy: { createdAt: "desc" } },
        _count: { select: { downloads: true } },
      },
    });

    if (!skill) {
      throw new NotFoundException("Skill not found");
    }

    return skill;
  }

  async findVersions(slug: string) {
    const skill = await this.findBySlug(slug);
    return skill.versions;
  }

  async findVersion(slug: string, version: string) {
    const skill = await this.prisma.skill.findUnique({
      where: { slug },
      include: {
        versions: {
          where: { version },
          include: { reviews: true, createdBy: true },
        },
      },
    });

    const match = skill?.versions[0];
    if (!match) {
      throw new NotFoundException("Skill version not found");
    }
    return match;
  }

  async uploadNewSkill(file: Express.Multer.File, user: User) {
    if (!file) {
      throw new BadRequestException("bundle file is required");
    }

    if (user.role !== UserRole.developer && user.role !== UserRole.admin) {
      throw new ForbiddenException("You do not have permission to upload skills");
    }

    const inspected = await this.bundleInspector.inspect(file.buffer);
    const slug = this.slugify(inspected.manifest.name);

    const existing = await this.prisma.skill.findUnique({ where: { slug } });
    if (existing) {
      throw new BadRequestException("Skill already exists. Upload a new version instead.");
    }

    const key = `${slug}/${inspected.manifest.version}.zip`;
    const bundleUri = await this.storageService.uploadBundle(key, file.buffer);

    const skill = await this.prisma.skill.create({
      data: {
        slug,
        name: inspected.manifest.name,
        description: inspected.manifest.description ?? "No description provided.",
        ownerTeam: user.team,
        ownerUserId: user.id,
        status: SkillStatus.pending_review,
        versions: {
          create: {
            version: inspected.manifest.version,
            changelog: "Initial upload",
            bundleUri,
            manifestJson: inspected.manifestJson as Prisma.InputJsonValue,
            skillMdRaw: inspected.skillMdRaw,
            renderedHtml: inspected.renderedHtml,
            reviewStatus: ReviewStatus.pending,
            createdById: user.id,
          },
        },
      },
      include: {
        versions: true,
      },
    });

    await this.syncTags(skill.id, inspected.manifest.tags ?? []);
    return this.findBySlug(slug);
  }

  async uploadVersion(slug: string, file: Express.Multer.File, user: User) {
    if (!file) {
      throw new BadRequestException("bundle file is required");
    }

    const skill = await this.prisma.skill.findUnique({ where: { slug } });
    if (!skill) {
      throw new NotFoundException("Skill not found");
    }

    const isOwner = skill.ownerUserId === user.id;
    if (!(user.role === UserRole.admin || isOwner)) {
      throw new ForbiddenException("Only the owner or admin can upload new versions");
    }

    const inspected = await this.bundleInspector.inspect(file.buffer);
    const key = `${slug}/${inspected.manifest.version}.zip`;
    const bundleUri = await this.storageService.uploadBundle(key, file.buffer);

    const version = await this.prisma.skillVersion.create({
      data: {
        skillId: skill.id,
        version: inspected.manifest.version,
        changelog: `Uploaded ${inspected.manifest.version}`,
        bundleUri,
        manifestJson: inspected.manifestJson as Prisma.InputJsonValue,
        skillMdRaw: inspected.skillMdRaw,
        renderedHtml: inspected.renderedHtml,
        reviewStatus: ReviewStatus.pending,
        createdById: user.id,
      },
    });

    await this.prisma.skill.update({
      where: { id: skill.id },
      data: {
        description: inspected.manifest.description ?? skill.description,
        status: SkillStatus.pending_review,
      },
    });

    await this.syncTags(skill.id, inspected.manifest.tags ?? []);
    return version;
  }

  async download(slug: string, user?: User) {
    const skill = await this.prisma.skill.findUnique({
      where: { slug },
      include: {
        versions: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!skill || skill.versions.length === 0) {
      throw new NotFoundException("Skill not found");
    }

    const version = skill.versions[0];
    await this.prisma.downloadEvent.create({
      data: {
        skillId: skill.id,
        version: version.version,
        userId: user?.id,
      },
    });

    return {
      bundleUri: version.bundleUri,
      version: version.version,
    };
  }

  async tags() {
    return this.prisma.tag.findMany({ orderBy: { name: "asc" } });
  }

  async keywordSearch(query: string) {
    return this.searchService.search(query);
  }

  private async syncTags(skillId: string, tagNames: string[]) {
    // TODO: move tag sync into a background job when uploads become high-volume.
    await this.prisma.skillTag.deleteMany({ where: { skillId } });

    for (const tagName of tagNames) {
      const tag = await this.prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });

      await this.prisma.skillTag.create({
        data: {
          skillId,
          tagId: tag.id,
        },
      });
    }
  }

  private slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
}
