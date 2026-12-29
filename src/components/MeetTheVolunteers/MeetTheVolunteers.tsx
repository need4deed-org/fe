"use client";

import { PaginatedCards } from "@/components/core/paginatedCards/PaginatedCards";
import { FullWidthContainer, SectionContainer } from "@/components/styled/container";
import { ScreenTypes } from "@/config/constants";
import { SyntheticEvent, useId } from "react";
import { useTranslation } from "react-i18next";
import { ReelCard } from "./ReelCard";
import { LOCAL_VIDEOS, REELS } from "./reels";
import { InstagramLink, InstagramPanel, InstagramIntro, LocalVideoGrid, StoriesHeading } from "./styles";

const CARDS_PER_PAGE = {
  [ScreenTypes.MOBILE]: 1,
  [ScreenTypes.TABLET]: 2,
  [ScreenTypes.DESKTOP]: 3,
};

function pauseOtherVideos(event: SyntheticEvent<HTMLDivElement>) {
  for (const video of event.currentTarget.querySelectorAll("video")) {
    if (video !== event.target && !video.paused) video.pause();
  }
}

export function MeetTheVolunteers() {
  const { t } = useTranslation();
  const noticeId = useId();

  return (
    <FullWidthContainer id="meet-the-volunteers" background-color="var(--color-magnolia-light)">
      <SectionContainer as="section" aria-labelledby="meet-the-volunteers-title">
        <StoriesHeading id="meet-the-volunteers-title">{t("website.meetTheVolunteers.title")}</StoriesHeading>
        <LocalVideoGrid onPlayCapture={pauseOtherVideos}>
          {LOCAL_VIDEOS.map((video) => (
            <ReelCard key={video.id} {...video} />
          ))}
        </LocalVideoGrid>
        <InstagramPanel aria-labelledby="instagram-stories-title">
          <InstagramIntro>
            <h3 id="instagram-stories-title">{t("website.meetTheVolunteers.instagramHeading")}</h3>
            <p id={noticeId}>{t("website.meetTheVolunteers.notice")}</p>
            <InstagramLink href="https://www.instagram.com/need4deed/">
              {t("website.meetTheVolunteers.more")}
            </InstagramLink>
          </InstagramIntro>
          <PaginatedCards
            cards={REELS.map((reel) => (
              <ReelCard key={reel.id} {...reel} noticeId={noticeId} />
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
