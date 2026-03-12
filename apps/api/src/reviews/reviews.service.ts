import { Injectable, NotFoundException } from "@nestjs/common";
import { ReviewStatus, SkillStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  pending() {
    return this.prisma.skillVersion.findMany({
      where: { reviewStatus: ReviewStatus.pending },
      include: {
        skill: true,
        createdBy: true,
        reviews: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async approve(skillVersionId: string, reviewerId: string, comment?: string) {
    const version = await this.prisma.skillVersion.findUnique({
      where: { id: skillVersionId },
      include: { skill: true },
    });
    if (!version) {
      throw new NotFoundException("Skill version not found");
    }

    await this.prisma.review.create({
      data: {
        skillVersionId,
        reviewerId,
        status: ReviewStatus.approved,
        comment,
      },
    });

    await this.prisma.skillVersion.update({
      where: { id: skillVersionId },
      data: { reviewStatus: ReviewStatus.approved },
    });

    await this.prisma.skill.update({
      where: { id: version.skillId },
      data: { status: SkillStatus.published },
    });

    return this.prisma.skillVersion.findUnique({ where: { id: skillVersionId } });
  }

  async reject(skillVersionId: string, reviewerId: string, comment?: string) {
    const version = await this.prisma.skillVersion.findUnique({
      where: { id: skillVersionId },
      include: { skill: true },
    });
    if (!version) {
      throw new NotFoundException("Skill version not found");
    }

    await this.prisma.review.create({
      data: {
        skillVersionId,
        reviewerId,
        status: ReviewStatus.rejected,
        comment,
      },
    });

    await this.prisma.skillVersion.update({
      where: { id: skillVersionId },
      data: { reviewStatus: ReviewStatus.rejected },
    });

    await this.prisma.skill.update({
      where: { id: version.skillId },
      data: { status: SkillStatus.rejected },
    });

    return this.prisma.skillVersion.findUnique({ where: { id: skillVersionId } });
  }
}
