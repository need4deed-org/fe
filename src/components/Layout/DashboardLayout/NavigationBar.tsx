import styled from "styled-components";

import { Paragraph } from "@/components/styled/text";
import { getAdminRoutes, isPathActive } from "@/components/Dashboard/Admin/nav-items";
import { ROUTES } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  BookOpenTextIcon,
  CalendarDotsIcon,
  ChartBarIcon,
  DotsThreeCircleIcon,
  HouseIcon,
  NotepadIcon,
  QuestionIcon,
  ShieldCheckIcon,
  ShootingStarIcon,
  UserCheckIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ElementType, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { NotificationBadge, useUnreadMentionsCount } from "./NotificationBadge";
import { UserRole } from "need4deed-sdk";
import { managedGroups } from "@/utils/group-membership";

const BarContainer = styled.div`
  display: flex;
  flex-direction: column;
  position: sticky;
  width: var(--dashboard-navigation-bar-container-width);
  top: 112px;
  left: 0;
  z-index: 0;
  gap: var(--dashboard-navigation-bar-gap);
  background-color: var(--color-orchid-subtle);
  border-top-right-radius: var(--dashboard-navigation-bar-border-radius);
  border-bottom-right-radius: var(--dashboard-navigation-bar-border-radius);
  padding: var(--dashboard-navigation-bar-padding);

  @media (max-width: 767px) {
    flex-direction: row;
    justify-content: center;
    align-items: flex-start;
    position: fixed;
    top: unset;
    bottom: 0;
    z-index: 20;
    width: 100%;
    height: var(--dashboard-navigation-bar-mobile-height);
    box-sizing: border-box;
    gap: 6px;
    padding: 8px 12px;
    border-radius: var(--dashboard-navigation-bar-border-radius) var(--dashboard-navigation-bar-border-radius) 0 0;
    pointer-events: auto;
  }
`;

const NavigationWrapper = styled.div`
  @media (max-width: 767px) {
    position: fixed;
    z-index: 21;
    right: 0;
    bottom: 0;
    left: 0;
    height: var(--dashboard-navigation-bar-mobile-height);
    pointer-events: none;
  }
`;

const MoreMenu = styled.div`
  display: none;

  @media (max-width: 767px) {
    display: grid;
    position: absolute;
    z-index: 22;
    right: 12px;
    bottom: calc(var(--dashboard-navigation-bar-mobile-height) + 8px);
    left: 12px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 12px;
    border: 1px solid var(--color-orchid-subtle);
    border-radius: var(--dashboard-navigation-bar-border-radius);
    background: var(--color-white);
    box-shadow: 0 8px 24px rgba(44, 33, 74, 0.2);
    pointer-events: auto;
  }
`;

const Option = styled(Link)<{ $hideOnMobile?: boolean; $mobileOrder?: number }>`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--dashboard-navigation-bar-option-gap);
  cursor: pointer;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-decoration: none;

  @media (max-width: 767px) {
    display: ${({ $hideOnMobile }) => ($hideOnMobile ? "none" : "flex")};
    order: ${({ $mobileOrder }) => $mobileOrder};
    flex: 1 1 0;
    min-width: 0;
    padding: 0 6px;
  }
`;

const MoreButton = styled.button<{ $mobileOrder: number }>`
  display: none;

  @media (max-width: 767px) {
    display: flex;
    order: ${({ $mobileOrder }) => $mobileOrder};
    flex: 1 1 0;
    min-width: 0;
    flex-direction: column;
    justify-content: center;
    gap: var(--dashboard-navigation-bar-option-gap);
    padding: 0 6px;
    border: 0;
    background: transparent;
    color: inherit;
    font-family: inherit;
    cursor: pointer;
  }
`;

const MoreMenuOption = styled(Option)`
  @media (max-width: 767px) {
    min-width: 72px;
    min-height: 72px;
    padding: 8px 4px;
    border-radius: var(--button-border-radius);
    background: var(--color-orchid-subtle);
  }
`;

interface IconDivProps {
  $isSelected: boolean;
}

const IconDiv = styled.div<IconDivProps>`
  display: flex;
  position: relative;
  align-items: center;
  justify-content: center;
  width: var(--dashboard-navigation-bar-option-icon-div-size);
  height: var(--dashboard-navigation-bar-option-icon-div-size);
  border-radius: var(--dashboard-navigation-bar-option-icon-div-size);
  background-color: var(--color-orchid);
  margin: auto;
  background-color: ${({ $isSelected }) => ($isSelected ? "var(--color-midnight)" : "var(--color-orchid)")};
`;

interface StyledParagraphProps {
  label: string;
  isSelected?: boolean;
}

const StyledParagraph = ({ label, isSelected }: StyledParagraphProps) => {
  return (
    <NavLabel
      color={isSelected ? "var(--color-black)" : "var(--color-midnight)"}
      fontSize="var(--dashboard-navigation-bar-option-text-size)"
      fontWeight="var(--dashboard-navigation-bar-option-text-weight)"
      letterSpacing="var(--dashboard-navigation-bar-option-text-letter-spacing)"
      lineheight="var(--dashboard-navigation-bar-option-text-size)"
      margin="auto"
    >
      {label}
    </NavLabel>
  );
};

const NavLabel = styled(Paragraph)`
  text-align: center;
  overflow-wrap: anywhere;
  width: 100%;
`;

interface BarOptions {
  label: string;
  ariaLabel?: string;
  Icon?: ElementType;
  route: string;
  activeRoutes?: string[];
  text?: string;
}

export function NavigationBar() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const { t, i18n } = useTranslation();
  const currentPathname = usePathname();
  const user = useCurrentUser();
  const lang = i18n.language;
  const adminRoutes = getAdminRoutes(lang);
  const unreadMentionsCount = useUnreadMentionsCount();
  const navigationRef = useRef<HTMLDivElement>(null);

  const isAgent = user?.role === UserRole.AGENT;
  const isVolunteer = user?.role === UserRole.VOLUNTEER;
  const canSeeStaffNav = !isAgent && !isVolunteer;
  const isStaff = user?.role === UserRole.COORDINATOR || user?.role === UserRole.ADMIN;
  const isAdmin = user?.role === UserRole.ADMIN;

  const userInitials = user?.fullName
    ? user.fullName
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.firstName?.[0]?.toUpperCase() || "";

  const options: BarOptions[] = [
    {
      label: t("dashboard.home.sidebar.home"),
      ariaLabel: unreadMentionsCount
        ? `${t("dashboard.home.sidebar.home")}, ${t("dashboard.home.sidebar.unreadMentions", { count: unreadMentionsCount })}`
        : undefined,
      Icon: HouseIcon,
      route: ROUTES.dashboard(lang),
    },
    ...(isVolunteer
      ? []
      : [
          {
            label: t("dashboard.home.sidebar.volunteers"),
            Icon: UserCheckIcon,
            route: ROUTES.volunteers(lang),
          },
        ]),
    {
      label: t("dashboard.home.sidebar.opportunities"),
      Icon: ShootingStarIcon,
      route: ROUTES.opportunities(lang),
    },
    ...(isVolunteer
      ? []
      : [
          {
            label: t("dashboard.home.sidebar.agents"),
            Icon: BookOpenTextIcon,
            route: ROUTES.organizations(lang),
          },
        ]),
    ...(isVolunteer
      ? []
      : [
          {
            label: t("dashboard.home.sidebar.posts"),
            Icon: NotepadIcon,
            route: ROUTES.discussions(lang),
          },
        ]),
    ...(canSeeStaffNav
      ? [
          {
            label: t("dashboard.home.sidebar.calendar"),
            Icon: CalendarDotsIcon,
            route: ROUTES.calendar(lang),
          },
        ]
      : []),
    ...(isAgent && managedGroups(user).length > 0
      ? [
          {
            label: t("dashboard.home.sidebar.group"),
            Icon: UsersThreeIcon,
            route: ROUTES.groupConsole(lang),
          },
        ]
      : []),
    ...(isAgent
      ? [
          {
            label: t("dashboard.home.sidebar.statistics"),
            Icon: ChartBarIcon,
            route: ROUTES.statistics(lang),
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            label: t("dashboard.home.sidebar.admin"),
            Icon: ShieldCheckIcon,
            route: adminRoutes[0],
            activeRoutes: adminRoutes,
          },
        ]
      : []),
    {
      label: t("dashboard.home.sidebar.profile"),
      text: userInitials,
      route: ROUTES.settings(lang),
    },
    ...(isVolunteer
      ? []
      : [
          {
            label: t("dashboard.home.sidebar.help"),
            Icon: QuestionIcon,
            route: ROUTES.help(lang),
          },
        ]),
  ];

  const primaryRoutes = isStaff
    ? [ROUTES.dashboard(lang), ROUTES.volunteers(lang), ROUTES.opportunities(lang)]
    : [ROUTES.dashboard(lang), ROUTES.settings(lang)];

  // Admin pages live under other sections' URLs (e.g. /organizations/domains), so they only highlight "Admin".
  const isSelectedOption = ({ route, activeRoutes }: BarOptions) =>
    activeRoutes
      ? activeRoutes.some((adminRoute) => isPathActive(currentPathname, adminRoute))
      : route === ROUTES.dashboard(lang)
        ? currentPathname === route
        : isPathActive(currentPathname, route) &&
          !adminRoutes.some((adminRoute) => isPathActive(currentPathname, adminRoute));

  const moreOptions = options.filter(({ route }) => !primaryRoutes.includes(route));
  const moreIsSelected = moreOptions.some(isSelectedOption);
  const closeMoreMenu = useCallback(() => setIsMoreOpen(false), []);

  useEffect(() => {
    if (!isMoreOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!navigationRef.current?.contains(event.target as Node)) closeMoreMenu();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMoreMenu();
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [closeMoreMenu, isMoreOpen]);
  return (
    <NavigationWrapper ref={navigationRef}>
      {isMoreOpen && (
        <MoreMenu>
          {moreOptions.map((option) => {
            const { label, ariaLabel, Icon, text, route } = option;
            const isSelected = isSelectedOption(option);
            return (
              <MoreMenuOption
                href={route}
                aria-current={isSelected ? "page" : undefined}
                aria-label={ariaLabel ?? label}
                key={label}
                onClick={closeMoreMenu}
              >
                <IconDiv $isSelected={isSelected}>
                  {(Icon && <Icon size={24} color={isSelected ? "var(--color-orchid)" : "var(--color-midnight)"} />) ||
                    (text && <StyledParagraph isSelected={isSelected} label={text} />)}
                </IconDiv>
                <StyledParagraph isSelected={isSelected} label={label} />
              </MoreMenuOption>
            );
          })}
        </MoreMenu>
      )}
      <BarContainer>
        {options.map((option) => {
          const { label, ariaLabel, Icon, text, route } = option;
          const isSelected = isSelectedOption(option);
          const mobileOrder = primaryRoutes.indexOf(route);

          return (
            <Option
              $hideOnMobile={mobileOrder === -1}
              $mobileOrder={mobileOrder}
              href={route}
              aria-current={isSelected ? "page" : undefined}
              aria-label={ariaLabel ?? label}
              key={label}
            >
              <IconDiv $isSelected={isSelected}>
                {label === t("dashboard.home.sidebar.home") && <NotificationBadge />}
                {(Icon && <Icon size={24} color={isSelected ? "var(--color-orchid)" : "var(--color-midnight)"} />) ||
                  (text && <StyledParagraph isSelected={isSelected} label={text} />)}
              </IconDiv>
              <StyledParagraph label={label} />
            </Option>
          );
        })}
        <MoreButton
          $mobileOrder={primaryRoutes.length}
          type="button"
          aria-expanded={isMoreOpen}
          aria-label={t("dashboard.home.sidebar.more")}
          onClick={() => setIsMoreOpen((isOpen) => !isOpen)}
        >
          <IconDiv $isSelected={moreIsSelected || isMoreOpen}>
            <DotsThreeCircleIcon
              size={24}
              color={moreIsSelected || isMoreOpen ? "var(--color-orchid)" : "var(--color-midnight)"}
            />
          </IconDiv>
          <StyledParagraph isSelected={moreIsSelected} label={t("dashboard.home.sidebar.more")} />
        </MoreButton>
      </BarContainer>
    </NavigationWrapper>
  );
}
