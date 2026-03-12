import { BadRequestException } from "@nestjs/common";
import { SkillManifest } from "@private-skill-hub/shared";
import semver from "semver";

export function validateManifest(manifest: unknown): SkillManifest {
  if (!manifest || typeof manifest !== "object") {
    throw new BadRequestException("manifest.json must contain a valid JSON object");
  }

  const candidate = manifest as SkillManifest;
  if (!candidate.name?.trim()) {
    throw new BadRequestException("manifest.name is required");
  }

  if (!candidate.version?.trim()) {
    throw new BadRequestException("manifest.version is required");
  }

  if (!semver.valid(candidate.version)) {
    throw new BadRequestException("manifest.version must be valid semver");
  }

  if (candidate.tags && !Array.isArray(candidate.tags)) {
    throw new BadRequestException("manifest.tags must be an array");
  }

  return candidate;
}
