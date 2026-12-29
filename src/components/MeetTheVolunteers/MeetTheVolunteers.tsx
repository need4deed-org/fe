"use client";

import { PaginatedCards } from "@/components/core/paginatedCards/PaginatedCards";
import { FullWidthContainer, SectionContainer } from "@/components/styled/container";
import { Heading3 } from "@/components/styled/text";
import { ScreenTypes } from "@/config/constants";
import { SyntheticEvent, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ReelCard } from "./ReelCard";
import { LOCAL_VIDEOS, REELS } from "./reels";
import { InstagramLink, InstagramPanel, InstagramIntro, LocalVideoGrid, StoriesHeading } from "./styles";

const CARDS_PER_PAGE = {
  [ScreenTypes.MOBILE]: 1,
  [ScreenTypes.TABLET]: 2,
  [ScreenTypes.DESKTOP]: 3,
};

function pauseOtherVideos(grid: HTMLDivElement | null, currentPlayer?: EventTarget) {
  if (!grid) return;

  for (const video of grid.querySelectorAll("video")) {
    if (video !== currentPlayer && !video.paused) video.pause();
  }
}

export function MeetTheVolunteers() {
  const { t } = useTranslation();
  const noticeId = useId();
  const videoGrid = useRef<HTMLDivElement>(null);

  return (
    <FullWidthContainer id="meet-the-volunteers" background-color="var(--color-magnolia-light)">
      <SectionContainer as="section" aria-labelledby="meet-the-volunteers-title">
        <StoriesHeading id="meet-the-volunteers-title">{t("website.meetTheVolunteers.title")}</StoriesHeading>
        <LocalVideoGrid
          ref={videoGrid}
          onPlayCapture={(event: SyntheticEvent<HTMLDivElement>) => pauseOtherVideos(event.currentTarget, event.target)}
        >
          {LOCAL_VIDEOS.map((video) => (
            <ReelCard key={video.id} {...video} />
          ))}
        </LocalVideoGrid>
        <InstagramPanel aria-labelledby="instagram-stories-title">
          <InstagramIntro>
            <Heading3 id="instagram-stories-title" margin={0}>
              {t("website.meetTheVolunteers.instagramHeading")}
            </Heading3>
            <p id={noticeId}>{t("website.meetTheVolunteers.notice")}</p>
            <InstagramLink href="https://www.instagram.com/need4deed/">
              {t("website.meetTheVolunteers.more")}
            </InstagramLink>
          </InstagramIntro>
          <PaginatedCards
            cards={REELS.map((reel) => (
              <ReelCard
                key={reel.id}
                {...reel}
                noticeId={noticeId}
                onInstagramActivate={() => pauseOtherVideos(videoGrid.current)}
              />
            ))}
            arrowButtonColor="orchid-dark"
            bottomIndicatorColor="orchid-dark"
            bottomCurrentIndicatorColor="aubergine-light"
            cardsPerPageMap={CARDS_PER_PAGE}
          />
        </InstagramPanel>
      </SectionContainer>
    </FullWidthContainer>
  );
}
