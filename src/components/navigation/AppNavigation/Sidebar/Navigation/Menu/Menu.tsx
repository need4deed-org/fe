import styled from "styled-components";
import { MainItem, List } from "@/hooks/useAppNavigation";
import { MenuLinkButton } from "./MenuLinkButton";
import { MenuButton } from "./MenuButton";

type MenuProps = {
  breakpoint: number;
  items: MainItem[];
  lists: List[];
};

export const Menu = ({ breakpoint, items, lists }: MenuProps) => {
  return (
    <Container>
      <MainList $breakpoint={breakpoint}>
        {items.map(({ route, Icon, label }) => {
          return (
            <ListItem key={route}>
              <MenuLinkButton href={route} Icon={Icon} label={label} />
            </ListItem>
          );
        })}
      </MainList>
      {lists.map((items, i) => (
        <SecondaryList key={i} $breakpoint={breakpoint}>
          {items.map((item, i) => (
            <ListItem key={i}>
              {item.type === "link" ? (
                <MenuLinkButton href={item.route} Icon={item.Icon} label={item.label} />
              ) : (
                <MenuButton Icon={item.Icon} label={item.label} onClick={item.onClick} />
              )}
            </ListItem>
          ))}
        </SecondaryList>
      ))}
    </Container>
  );
};

const Container = styled.div`
  display: -webkit-flex;
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  min-height: 100%;
`;

const MainList = styled.ul<{ $breakpoint: number }>`
  display: -webkit-flex;
  display: flex;
  flex-direction: column;
  gap: var(--small-spacing);
  padding-left: var(--medium-spacing);
  padding-right: var(--medium-spacing);
  padding-bottom: var(--medium-spacing);

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    padding: var(--medium-spacing);
  }
`;

const ListItem = styled.li`
  flex: 1;
  width: 100%;
`;

const SecondaryList = styled.ul<{ $breakpoint: number }>`
  display: -webkit-flex;
  display: flex;
  flex-direction: column;
  gap: var(--small-spacing);
  padding: var(--medium-spacing);
  border-top: var(--border-width) solid var(--pale-lavender);

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    padding: var(--medium-spacing);
  }
`;
