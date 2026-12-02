import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { MainLinkButton } from "./MainLinkButton";
import { useAppNavigation, MainItem, List as ListType } from "@/hooks/useAppNavigation";
import { MainButton } from "./MainButton";
import { ListIcon } from "@phosphor-icons/react";
import { useState, useId } from "react";
import { usePathname } from "next/navigation";
import { MoreMenu } from "@/components/navigation/MoreMenu";
import { Menu } from "./Menu";

type NavigationProps = {
  breakpoint: number;
};

const getMoreSelected = (items: MainItem[], lists: ListType[], pathname: string): boolean => {
  const currentItem = items.find(({ route }) => pathname.includes(route));
  if (currentItem) return true;
  for (const list of lists) {
    const currentItem = list.find((item) => (item.type === "link" ? pathname.includes(item.route) : false));
    if (currentItem) return true;
  }
  return false;
};

export const Navigation = ({ breakpoint }: NavigationProps) => {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const user = useCurrentUser();
  const { main, lists } = useAppNavigation({ t, language, user });
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const moreMenuId = useId();
  const MAX_MOBILE_ITEMS = 5;
  const MAX_MAIN_LINKS = MAX_MOBILE_ITEMS - 1; // Remove 1 to make room for the more button
  const barItems = main.length > MAX_MAIN_LINKS ? main.slice(0, MAX_MAIN_LINKS) : main;
  const menuItems = main.length > MAX_MAIN_LINKS ? main.slice(MAX_MAIN_LINKS) : [];
  const moreSelected = getMoreSelected(menuItems, lists, pathname);

  return (
    <Background $breakpoint={breakpoint} aria-label={t("website.header.mainNavigation")}>
      <List $breakpoint={breakpoint}>
        {barItems.map(({ route, Icon, label, Badge }) => {
          return (
            <ListItem key={route} $breakpoint={breakpoint}>
              <MainLinkButton href={route} breakpoint={breakpoint} Icon={Icon} label={label} Badge={Badge} />
            </ListItem>
          );
        })}
        {menuItems.length || lists.length ? (
          <MoreButtonListItem>
            <MainButton
              breakpoint={breakpoint}
              aria={{
                current: moreSelected,
                expanded: menuOpen,
                controls: moreMenuId,
              }}
              selected={moreSelected}
              Icon={ListIcon}
              label={t("dashboard.home.sidebar.more")}
              onClick={() => setMenuOpen(true)}
            />
            <MoreMenu id={moreMenuId} breakpoint={breakpoint} open={menuOpen} onRequestClose={() => setMenuOpen(false)}>
              <Menu breakpoint={breakpoint} items={menuItems} lists={lists} />
            </MoreMenu>
          </MoreButtonListItem>
        ) : null}
      </List>
    </Background>
  );
};

const Background = styled.nav<{ $breakpoint: number }>`
  display: -webkit-flex;
  display: flex;
  align-items: center;
  gap: var(--medium-spacing);
  min-height: 100%;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    display: block;
    height: 100%;
  }
`;

const List = styled.ul<{ $breakpoint: number }>`
  display: -webkit-flex;
  display: flex;
  flex-direction: column;
  gap: var(--small-spacing);
  width: 100%;
  height: 100%;
  padding-top: var(--medium-spacing);

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    flex-direction: row;
    width: 100%;
    height: 100%;
    padding: var(--small-spacing);
  }
`;

const ListItem = styled.li<{ $breakpoint: number }>`
  flex: 1;
  height: 100%;
  padding-left: var(--medium-spacing);
  padding-right: var(--medium-spacing);

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    padding: 0;
  }
`;

const MoreButtonListItem = styled.li`
  flex: 1;
  height: 100%;
`;
