"use client";

import { DashboardRoutes } from "@/config/constants";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

type NavItem = {
  route: DashboardRoutes;
  labelKey: string;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { route: DashboardRoutes.AdminDomains, labelKey: "dashboard.admin.nav.domains" },
  { route: DashboardRoutes.AdminStatistics, labelKey: "dashboard.admin.nav.stats" },
  { route: DashboardRoutes.AdminNgoVolunteers, labelKey: "dashboard.admin.nav.ngoVolunteers" },
  { route: DashboardRoutes.AdminAccounts, labelKey: "dashboard.admin.nav.accounts" },
  { route: DashboardRoutes.AdminGroups, labelKey: "dashboard.admin.nav.groups", adminOnly: true },
  { route: DashboardRoutes.AdminEmailTemplates, labelKey: "dashboard.admin.nav.emailTemplates" },
];

export const getAdminNavItems = (isAdmin: boolean) => NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

export function AdminNav() {
  const { t, i18n } = useTranslation();
  const pathname = usePathname();
  const { isAdmin } = useAuth();
  const items = getAdminNavItems(isAdmin);

  return (
    <Nav aria-label={t("dashboard.admin.title")}>
      {items.map(({ route, labelKey }) => {
        const href = `/${i18n.language}${route}`;
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <NavLink key={route} href={href} aria-current={isActive ? "page" : undefined} $isActive={isActive}>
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
