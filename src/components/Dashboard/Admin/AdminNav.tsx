"use client";

import { ROUTES } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole } from "need4deed-sdk";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

type AdminNavItem = { route: (lang: string) => string; labelKey: string; adminOnly?: boolean };

const NAV_ITEMS: AdminNavItem[] = [
  { route: ROUTES.domains, labelKey: "dashboard.admin.nav.domains" },
  { route: ROUTES.metrics, labelKey: "dashboard.admin.nav.stats" },
  { route: ROUTES.ngoVolunteers, labelKey: "dashboard.admin.nav.ngoVolunteers" },
  { route: ROUTES.accounts, labelKey: "dashboard.admin.nav.accounts" },
  { route: ROUTES.emails, labelKey: "dashboard.admin.nav.emailTemplates" },
  { route: ROUTES.groups, labelKey: "dashboard.admin.nav.groups", adminOnly: true },
];

export const isPathActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export const getAdminRoutes = (lang: string) => NAV_ITEMS.map(({ route }) => route(lang));

export function AdminNav() {
  const { t, i18n } = useTranslation();
  const pathname = usePathname();
  const user = useCurrentUser();
  const items = NAV_ITEMS.filter(({ adminOnly }) => !adminOnly || user?.role === UserRole.ADMIN);

  return (
    <Nav aria-label={t("dashboard.admin.title")}>
      {items.map(({ route, labelKey }) => {
        const href = route(i18n.language);
        const isActive = isPathActive(pathname, href);

        return (
          <NavLink key={href} href={href} aria-current={isActive ? "page" : undefined} $isActive={isActive}>
            {t(labelKey)}
          </NavLink>
        );
      })}
    </Nav>
  );
}

export default AdminNav;

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-8);
`;

const NavLink = styled(Link)<{ $isActive: boolean }>`
  padding: var(--spacing-8) var(--spacing-16);
  border-radius: var(--button-border-radius);
  border: 1px solid var(--color-orchid);
  background: ${({ $isActive }) => ($isActive ? "var(--color-orchid)" : "transparent")};
  color: var(--color-midnight);
  font-size: var(--text-p-font-size);
  font-weight: var(--font-weight-semi-bold);
  text-decoration: none;

  &:hover {
    background: var(--color-orchid-subtle);
  }
`;
