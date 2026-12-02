"use client";
import styled from "styled-components";
import { ListIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { MoreMenu } from "@/components/navigation/MoreMenu";
import { IconButton } from "@/components/core/buttons/IconButton";
import { Menu } from "./Menu";

const BREAKPOINT = 1000;

export const Navigation = () => {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuId = useId();

  return (
    <Background>
      <MenuToggleWrapper>
        <IconButton
          color="blue"
          aria={{
            label: t("website.header.openMenu"),
            expanded: menuOpen,
            controls: mobileMenuId,
          }}
          selected={menuOpen}
          Icon={ListIcon}
          onClick={() => setMenuOpen(true)}
        />
      </MenuToggleWrapper>
      <MoreMenu id={mobileMenuId} breakpoint={BREAKPOINT} open={menuOpen} onRequestClose={() => setMenuOpen(false)}>
        <Menu breakpoint={BREAKPOINT} />
      </MoreMenu>
    </Background>
  );
};

const Background = styled.div`
  flex: 1;

  @media screen and (max-width: ${BREAKPOINT}px) {
    display: -webkit-flex;
    display: flex;
    justify-content: flex-end;
  }
`;

const MenuToggleWrapper = styled.div`
  display: none;

  @media screen and (max-width: ${BREAKPOINT}px) {
    display: block;
  }
`;
