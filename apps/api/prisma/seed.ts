import { PrismaClient, ReviewStatus, RiskLevel, SkillStatus, UserRole } from "@prisma/client";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

const prisma = new PrismaClient();

async function renderMarkdown(markdown: string) {
  const html = await marked.parse(markdown);
  return sanitizeHtml(html);
}

async function main() {
  await prisma.downloadEvent.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.review.deleteMany();
  await prisma.skillTag.deleteMany();
  await prisma.skillVersion.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  const [viewer, developer, reviewer, admin] = await Promise.all([
    prisma.user.create({ data: { email: "viewer@example.com", name: "Vera Viewer", team: "platform", role: UserRole.viewer } }),
    prisma.user.create({ data: { email: "developer@example.com", name: "Devon Developer", team: "infra", role: UserRole.developer } }),
    prisma.user.create({ data: { email: "reviewer@example.com", name: "Riley Reviewer", team: "security", role: UserRole.reviewer } }),
    prisma.user.create({ data: { email: "admin@example.com", name: "Ada Admin", team: "platform", role: UserRole.admin } }),
  ]);

  const tags = await Promise.all(
    ["database", "backup", "security", "ops", "agent"].map((name) =>
      prisma.tag.create({ data: { name } }),
    ),
  );

  const postgresSkill = await prisma.skill.create({
    data: {
      slug: "postgres-backup",
      name: "Postgres Backup",
      description: "Backup PostgreSQL databases with retention policies.",
      ownerTeam: "infra",
      ownerUserId: developer.id,
      status: SkillStatus.published,
    },
  });

  const skillMd = `# Postgres Backup\n\nAutomates daily backups for PostgreSQL.\n\n## Steps\n\n- Validate storage\n- Run pg_dump\n- Upload archives`;

  await prisma.skillVersion.create({
    data: {
      skillId: postgresSkill.id,
      version: "1.0.0",
      changelog: "Initial internal release",
      bundleUri: "s3://skill-bundles/postgres-backup/1.0.0.zip",
      manifestJson: {
        name: "postgres-backup",
        version: "1.0.0",
        description: "Backup postgres database",
        tags: ["database", "backup"],
        author: "team-infra",
      },
      skillMdRaw: skillMd,
      renderedHtml: await renderMarkdown(skillMd),
      reviewStatus: ReviewStatus.approved,
      riskLevel: RiskLevel.low,
      createdById: developer.id,
    },
  });

  const securitySkill = await prisma.skill.create({
    data: {
      slug: "dependency-audit",
      name: "Dependency Audit",
      description: "Review dependency trees and flag risk hotspots.",
      ownerTeam: "security",
      ownerUserId: admin.id,
      status: SkillStatus.pending_review,
    },
  });

  const securityMd = `# Dependency Audit\n\nInspects dependencies and reports CVE exposure.`;

  const pendingVersion = await prisma.skillVersion.create({
    data: {
      skillId: securitySkill.id,
      version: "0.9.0",
      changelog: "Pending security review",
      bundleUri: "s3://skill-bundles/dependency-audit/0.9.0.zip",
      manifestJson: {
        name: "dependency-audit",
        version: "0.9.0",
        description: "Audit dependencies",
        tags: ["security", "ops"],
        author: "team-security",
      },
      skillMdRaw: securityMd,
      renderedHtml: await renderMarkdown(securityMd),
      reviewStatus: ReviewStatus.pending,
      riskLevel: RiskLevel.medium,
      createdById: admin.id,
    },
  });

  const promptSkill = await prisma.skill.create({
    data: {
      slug: "prompt-linter",
      name: "Prompt Linter",
      description: "Lint prompts for policy and structure issues.",
      ownerTeam: "platform",
      ownerUserId: admin.id,
      status: SkillStatus.published,
    },
  });

  await prisma.skillVersion.create({
    data: {
      skillId: promptSkill.id,
      version: "1.2.0",
      changelog: "Added internal policy checks",
      bundleUri: "s3://skill-bundles/prompt-linter/1.2.0.zip",
      manifestJson: {
        name: "prompt-linter",
        version: "1.2.0",
        description: "Lint prompts",
        tags: ["agent"],
        author: "team-platform",
      },
      skillMdRaw: "# Prompt Linter\n\nChecks prompts for common mistakes.",
      renderedHtml: await renderMarkdown("# Prompt Linter\n\nChecks prompts for common mistakes."),
      reviewStatus: ReviewStatus.approved,
      riskLevel: RiskLevel.low,
      createdById: admin.id,
    },
  });

  await prisma.skillTag.createMany({
    data: [
      { skillId: postgresSkill.id, tagId: tags.find((tag) => tag.name === "database")!.id },
      { skillId: postgresSkill.id, tagId: tags.find((tag) => tag.name === "backup")!.id },
      { skillId: securitySkill.id, tagId: tags.find((tag) => tag.name === "security")!.id },
      { skillId: securitySkill.id, tagId: tags.find((tag) => tag.name === "ops")!.id },
      { skillId: promptSkill.id, tagId: tags.find((tag) => tag.name === "agent")!.id },
    ],
  });

  await prisma.review.create({
    data: {
      skillVersionId: pendingVersion.id,
      reviewerId: reviewer.id,
      status: ReviewStatus.pending,
      comment: "Awaiting assessment",
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: developer.id,
        actorLabel: developer.email,
        action: "skill.uploaded",
        objectType: "skill_version",
        objectId: postgresSkill.id,
      },
      {
        actorId: admin.id,
        actorLabel: admin.email,
        action: "skill.uploaded",
        objectType: "skill_version",
        objectId: securitySkill.id,
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
