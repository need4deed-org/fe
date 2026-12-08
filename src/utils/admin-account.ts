import type { ApiUserGet } from "need4deed-sdk";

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

const CODE_KEYS: Record<string, AdminActionErrorKey> = {
  self: "self",
  last_admin: "lastAdmin",
  not_manageable: "notManageable",
  role_not_assignable: "roleNotAssignable",
  erased: "erased",
  not_deactivated: "notDeactivated",
  not_verified: "notVerified",
  deactivated: "deactivated",
};

const MESSAGE_KEYS: [RegExp, AdminActionErrorKey][] = [
  [/hasn't been verified/, "notVerified"],
  [/^Reactivate the account first/, "deactivated"],
];

export function adminActionErrorKey(body: unknown): AdminActionErrorKey | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const { code, message } = body as { code?: unknown; message?: unknown };
  const text = typeof message === "string" ? message : "";
  if (code === "not_manageable" && /volunteer profile/.test(text)) return "volunteerProfile";
  if (typeof code === "string" && CODE_KEYS[code]) return CODE_KEYS[code];
  return MESSAGE_KEYS.find(([pattern]) => pattern.test(text))?.[1];
}
