"use client";
import styled from "styled-components";
import { useState, useEffect } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Need4DeedLogoIcon } from "./svg/Need4DeedLogoIcon";

export const SplashScreen = () => {
  const [open, setOpen] = useState(true);
  const user = useCurrentUser();

  useEffect(() => {
    if (user) setOpen(false);
  }, [user]);

  return (
    <Background $open={open}>
      <Logo />
    </Background>
  );
};

const Background = styled.div<{ $open: boolean }>`
  display: ${({ $open }) => ($open ? "-webkit-flex" : "none")};
  display: ${({ $open }) => ($open ? "flex" : "none")};
  justify-content: center;
  align-items: center;
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background-color: var(--misty-lavender);
`;

const Logo = styled(Need4DeedLogoIcon)`
  width: 70px;
  fill: var(--blue);
`;
