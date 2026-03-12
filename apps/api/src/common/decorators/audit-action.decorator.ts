import { SetMetadata } from "@nestjs/common";

export const AUDIT_ACTION_KEY = "audit-action";
export const AuditAction = (action: string, objectType: string) =>
  SetMetadata(AUDIT_ACTION_KEY, { action, objectType });
