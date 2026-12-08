import type { AdminUserActionErrorCode, ApiAdminUserActionError, ApiUserGet } from "need4deed-sdk";

export type AccountStatus = "active" | "inactive" | "unverified";

export function accountStatus({
  isActive,
  deactivatedAt,
}: Pick<ApiUserGet, "isActive" | "deactivatedAt">): AccountStatus {
  if (isActive) return "active";
  return deactivatedAt ? "inactive" : "unverified";
}

export type AdminAccountAction = "role" | "passwordReset" | "deactivate" | "reactivate" | "delete";

export const ADMIN_ACTION_ERROR_KEYS = [
  "self",
  "samePerson",
  "lastAdmin",
  "notManageable",
  "volunteerProfile",
  "roleNotAssignable",
  "erased",
  "notDeactivated",
  "notVerified",
  "deactivated",
] as const;

export type AdminActionErrorKey = (typeof ADMIN_ACTION_ERROR_KEYS)[number];

const CODE_KEYS: Record<AdminUserActionErrorCode, AdminActionErrorKey> = {
  self: "self",
  last_admin: "lastAdmin",
  not_manageable: "notManageable",
  role_not_assignable: "roleNotAssignable",
  erased: "erased",
  not_deactivated: "notDeactivated",
  not_verified: "notVerified",
  deactivated: "deactivated",
};

const isActionError = (body: unknown): body is ApiAdminUserActionError =>
  typeof body === "object" &&
  body !== null &&
  typeof (body as ApiAdminUserActionError).code === "string" &&
  Object.hasOwn(CODE_KEYS, (body as ApiAdminUserActionError).code);

export function adminActionErrorKey(body: unknown): AdminActionErrorKey | undefined {
  if (!isActionError(body)) return undefined;
  const message = typeof body.message === "string" ? body.message : "";
  if (body.code === "not_manageable" && /volunteer profile/.test(message)) return "volunteerProfile";
  if (body.code === "self" && /same person/.test(message)) return "samePerson";
  return CODE_KEYS[body.code];
}
