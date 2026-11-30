"use elient";
import styled from "styled-components";
import { useState, useEffect, ReactNode, useRef } from "react";
import { IconButton } from "@/components/fields/IconButton";
import { useTranslation } from "react-i18next";
import { XIcon } from "@phosphor-icons/react";
import { InlineNeed4DeedLogo } from "@/components/svg/InlineNeed4DeedLogo";

type MoreMenuProps = {
  breakpoint: number;
  open: boolean;
  onRequestClose: () => void;
  children: ReactNode;
};

export const MoreMenu = ({ breakpoint, open, onRequestClose, children }: MoreMenuProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [animating, setAnimating] = useState(false);
  const { t } = useTranslation();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setInternalOpen(open);
    if (open) {
      openButtonRef.current = document.activeElement as HTMLButtonElement;
      setAnimating(true);
      closeButtonRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      openButtonRef.current?.focus();
      openButtonRef.current = null;
      document.body.style.overflow = "scroll";
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === "Escape") {
        handleRequestClose();
        return;
      }
      if (evt.key !== "Tab" || !containerRef.current) return;

      const focusables = Array.from(containerRef.current.querySelectorAll<HTMLElement>(focusableSelector));
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const focusIsOutside = !containerRef.current.contains(active);

      if (evt.shiftKey && (active === first || focusIsOutside)) {
        evt.preventDefault();
        last.focus();
      } else if (!evt.shiftKey && (active === last || focusIsOutside)) {
        evt.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onRequestClose]);

  const handleRequestClose = () => {
    setAnimating(true);
    onRequestClose();
  };

  return (
    <Container $breakpoint={breakpoint} $open={internalOpen}>
      <OverlayCloseButton tabIndex={-1} $breakpoint={breakpoint} onClick={handleRequestClose} />
      <Background
        $breakpoint={breakpoint}
        ref={containerRef}
        $open={internalOpen}
        $animating={animating}
        onTransitionEnd={() => setAnimating(false)}
      >
        <Header $breakpoint={breakpoint}>
          <IconButton
            aria={{
              label: t("website.header.closeMenu"),
            }}
            ref={closeButtonRef}
            Icon={XIcon}
            onClick={handleRequestClose}
          />
          <InlineNeed4DeedLogo />
        </Header>
        <ContentContainer $breakpoint={breakpoint}>{children}</ContentContainer>
      </Background>
    </Container>
  );
};

const Container = styled.div<{ $breakpoint: number; $open: boolean }>`
  width: 100%;
  height: 100%;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    position: fixed;
    left: ${({ $open }) => ($open ? "0" : "unset")};
    top: 0;
    right: 0;
    bottom: 0;
    width: unset;
  }
`;

const OverlayCloseButton = styled.button<{ $breakpoint: number }>`
  display: none;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

const Background = styled.div<{ $breakpoint: number; $open: boolean; $animating: boolean }>`
  width: 100%;
  height: 100%;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    display: -webkit-flex;
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    margin-right: ${({ $open }) => ($open ? "0" : "calc(var(--mobile-menu-width) * -1)")};
    width: var(--mobile-menu-width);
    background-color: var(--misty-lavender);
    border-left: var(--border-width) solid var(--pale-lavender);
    transition: ${({ $animating }) => ($animating ? "margin-right var(--medium-transition)" : "none")};
  }
`;

const Header = styled.header<{ $breakpoint: number }>`
  display: none;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    display: -webkit-flex;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: var(--medium-spacing);
    width: 100%;
    height: var(--header-height);
    padding-left: var(--large-spacing);
    padding-right: var(--large-spacing);
    border-bottom: var(--border-width) solid var(--pale-lavender);
  }

  > svg {
    width: 100%;
    fill: var(--blue);
  }
`;

const ContentContainer = styled.div<{ $breakpoint: number }>`
  flex: 1;
  width: 100%;
  height: 100%;

  @media screen and (max-width: ${({ $breakpoint }) => $breakpoint}px) {
    overflow-y: scroll;
  }
`;
