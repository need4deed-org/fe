import type { ApiUserGet } from "need4deed-sdk";

export type AccountStatus = "active" | "inactive" | "unverified";

export function accountStatus({
  isActive,
  deactivatedAt,
}: Pick<ApiUserGet, "isActive" | "deactivatedAt">): AccountStatus {
  if (isActive) return "active";
  return deactivatedAt ? "inactive" : "unverified";
}
