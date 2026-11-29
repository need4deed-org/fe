"use client";
import styled from "styled-components";
import { ListIcon } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MoreMenu } from "@/components/navigation/MoreMenu";
import { IconButton } from "@/components/fields/IconButton";
import { Menu } from "./Menu";

const BREAKPOINT = 1000;
const FOCUSABLE_SELECTOR =
  'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

const getFocusableElements = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => el.offsetParent !== null);

export const Navigation = () => {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuId = useId();
  /*const rootRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    if (menuOpen) {
      const menu = mobileMenuRef.current;
      if (menu) getFocusableElements(menu)[0]?.focus({ preventScroll: true });
    } else if (wasMenuOpenRef.current) {
      menuToggleRef.current?.focus();
    }
    wasMenuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    const root = rootRef.current;
    if (!menuOpen || !root) return;

    const inertElements: HTMLElement[] = [];
    for (let node: HTMLElement = root; node.parentElement && node !== document.body; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          inertElements.push(sibling);
        }
      }
    }

    const mobileQuery = window.matchMedia(`(max-width: ${BREAKPOINT}px)`);
    const closeOnDesktop = () => {
      if (!mobileQuery.matches) setMenuOpen(false);
    };
    mobileQuery.addEventListener("change", closeOnDesktop);

    return () => {
      inertElements.forEach((el) => (el.inert = false));
      mobileQuery.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const trapFocus = (e: KeyboardEvent) => {
      const menu = mobileMenuRef.current;
      if (!menu) return;

      const focusable = getFocusableElements(menu);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!menu.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      } else if (e.key === "Tab") {
        trapFocus(e);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);*/

  return (
    <Background>
      <MenuToggleWrapper>
        <IconButton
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
      <MoreMenu breakpoint={BREAKPOINT} open={menuOpen} onRequestClose={() => setMenuOpen(false)}>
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
