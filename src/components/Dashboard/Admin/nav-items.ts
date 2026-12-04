import { UserRole } from "need4deed-sdk";
import { ROUTES } from "@/constants/routes";

type AdminNavItem = { route: (lang: string) => string; labelKey: string; adminOnly?: boolean };

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { route: ROUTES.domains, labelKey: "dashboard.admin.nav.domains" },
  { route: ROUTES.metrics, labelKey: "dashboard.admin.nav.stats" },
  { route: ROUTES.ngoVolunteers, labelKey: "dashboard.admin.nav.ngoVolunteers" },
  { route: ROUTES.accounts, labelKey: "dashboard.admin.nav.accounts" },
  { route: ROUTES.groups, labelKey: "dashboard.admin.nav.groups", adminOnly: true },
  { route: ROUTES.emails, labelKey: "dashboard.admin.nav.emailTemplates" },
];

export const getAdminNavItems = (lang: string, role?: UserRole) =>
  ADMIN_NAV_ITEMS.filter(({ adminOnly }) => !adminOnly || role === UserRole.ADMIN).map(({ route, labelKey }) => ({
    href: route(lang),
    labelKey,
  }));

export const getAdminRoutes = (lang: string) => ADMIN_NAV_ITEMS.map(({ route }) => route(lang));

export const isPathActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
