"use client";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { getAdminNavItems, isPathActive } from "./nav-items";

export function AdminNav() {
  const { t, i18n } = useTranslation();
  const pathname = usePathname();
  const user = useCurrentUser();

  return (
    <Nav aria-label={t("dashboard.admin.title")}>
      {getAdminNavItems(i18n.language, user?.role).map(({ href, labelKey }) => {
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
