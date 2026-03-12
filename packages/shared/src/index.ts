export const USER_ROLES = ["viewer", "developer", "reviewer", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SKILL_STATUSES = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "archived",
] as const;
export type SkillStatus = (typeof SKILL_STATUSES)[number];

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const RISK_LEVELS = ["low", "medium", "high"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export interface SkillManifest {
  name: string;
  version: string;
  description?: string;
  tags?: string[];
  author?: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  team: string;
}
