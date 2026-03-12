import { UserRole } from "@prisma/client";

export const ROLE_PRIORITY: Record<UserRole, number> = {
  viewer: 1,
  developer: 2,
  reviewer: 3,
  admin: 4,
};
