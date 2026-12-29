import { Heading2 } from "@/components/styled/text";
import { BaseCard } from "@/components/styled/container";
import { screenSizeThresholds } from "@/config/constants";
import Image from "next/image";
import styled from "styled-components";

export const ReelViewport = styled(BaseCard)<{ $playing: boolean }>`
  width: min(100%, 320px);
  min-width: 0;
  aspect-ratio: ${({ $playing }) => ($playing ? "9 / 16" : "auto")};
  align-self: flex-start;
  position: relative;
  background: var(--color-orchid-dark);
  border-radius: var(--border-radius-large);

  @media (width < ${screenSizeThresholds.tablet}px) {
    &:has(> iframe) {
      /* Reclaim section and panel padding while keeping room for the focus outline. */
      --active-reel-width: min(320px, calc(100% + 2 * (var(--spacing-20) + var(--spacing-16) - var(--spacing-4))));
      width: var(--active-reel-width);
      flex-shrink: 0;
      margin-inline: calc((100% - var(--active-reel-width)) / 2);
    }
  }

  &:focus-within:has(> :is(video, iframe)) {
    outline: 2px solid var(--color-midnight);
    outline-offset: 2px;
  }
`;

export const ReelPlaceholder = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0;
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

export const ReelPhoto = styled.span`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--border-radius-large) var(--border-radius-large) 0 0;
  overflow: hidden;
`;

export const ReelCover = styled(Image)<{ $position?: string }>`
  object-fit: cover;
  object-position: ${({ $position }) => $position ?? "center"};
  border-radius: inherit;
`;

export const ReelCoverPlayIcon = styled.span`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  padding: var(--spacing-8);
  border-radius: 50%;
  color: var(--color-white);
  background: color-mix(in srgb, var(--color-midnight) 80%, transparent);
`;

export const ReelCoverCaption = styled.span`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
  padding: var(--spacing-8);
  border-radius: 0 0 var(--border-radius-large) var(--border-radius-large);
  color: var(--color-white);
  background: var(--color-midnight);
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

export const LocalVideo = styled.video`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: inherit;
  background: var(--color-black);
`;

export const ReelLoadLabel = styled.span`
  position: absolute;
  inset-inline: var(--spacing-8);
  bottom: var(--spacing-8);
  font-size: 0.875rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-8);
  padding: var(--spacing-8);
  border-radius: var(--border-radius-large);
  background: var(--color-orchid-light);
  color: var(--color-midnight);
`;

export const LocalVideoGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: var(--spacing-16);

  @media (min-width: ${screenSizeThresholds.tablet}px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${screenSizeThresholds.desktop}px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const InstagramPanel = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--spacing-24);
  padding: var(--spacing-16);
  border-radius: var(--border-radius-large);
  background: color-mix(in srgb, var(--color-orchid-light) 55%, var(--color-magnolia-light));

  @media (min-width: ${screenSizeThresholds.desktop}px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    align-items: center;
  }
`;

export const StoriesHeading = styled(Heading2)`
  &::after {
    content: "";
    display: block;
    width: var(--spacing-48);
    height: 4px;
    margin-top: var(--spacing-16);
    border-radius: var(--border-radius-large);
    background: var(--color-orchid-dark);
  }
`;

export const InstagramIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
  color: var(--color-midnight);

  & > p {
    margin: 0;
  }
`;
