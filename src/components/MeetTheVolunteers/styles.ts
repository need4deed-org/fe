import { BaseCard } from "@/components/styled/container";
import styled from "styled-components";

export const ReelViewport = styled(BaseCard)`
  width: min(100%, 320px);
  min-width: 0;
  aspect-ratio: 9 / 16;
  align-self: flex-start;
  position: relative;
  background: var(--color-orchid-dark);
  border-radius: var(--border-radius-large);
`;

export const ReelPlaceholder = styled.button`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-16);
  padding: var(--spacing-16);
  background: transparent;
  border: 0;
  border-radius: inherit;
  color: var(--color-midnight);
  font: inherit;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--color-midnight);
    outline-offset: 2px;
  }
`;

export const ReelFrame = styled.iframe`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: inherit;
`;

export const InstagramLink = styled.a`
  align-self: flex-start;
  color: var(--color-aubergine);
`;
