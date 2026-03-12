import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: string) {
    // TODO: augment PostgreSQL FTS with semantic embeddings and hybrid ranking.
    const sanitized = query.trim();
    if (!sanitized) {
      return [];
    }

    return this.prisma.$queryRawUnsafe<
      Array<{
        slug: string;
        name: string;
        description: string;
        status: string;
        rank: number;
      }>
    >(
      `
        SELECT
          s.slug,
          s.name,
          s.description,
          s.status::text AS status,
          max(s."updatedAt") as "updatedAt",
          ts_rank(
            to_tsvector('simple', coalesce(s.name, '') || ' ' || coalesce(s.description, '') || ' ' || coalesce(string_agg(t.name, ' '), '') || ' ' || coalesce(max(sv."skillMdRaw"), '')),
            plainto_tsquery('simple', $1)
          ) AS rank
        FROM "Skill" s
        LEFT JOIN "SkillTag" st ON st."skillId" = s.id
        LEFT JOIN "Tag" t ON t.id = st."tagId"
        LEFT JOIN "SkillVersion" sv ON sv."skillId" = s.id
        GROUP BY s.id
        HAVING to_tsvector('simple', coalesce(s.name, '') || ' ' || coalesce(s.description, '') || ' ' || coalesce(string_agg(t.name, ' '), '') || ' ' || coalesce(max(sv."skillMdRaw"), ''))
          @@ plainto_tsquery('simple', $1)
        ORDER BY rank DESC, "updatedAt" DESC
        LIMIT 20
      `,
      sanitized,
    );
  }
}
