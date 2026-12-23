"use client";

import { PlayCircleIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { getImageUrl } from "@/utils";
import { ReelCover, ReelCoverCaption, ReelCoverPlayIcon, ReelFrame, ReelPlaceholder, ReelViewport } from "./styles";

type Props = { id: string; firstName: string; cover?: string; video?: string };

function focusPlayer(player: HTMLElement | null) {
  player?.focus();
}

export function ReelCard({ id, firstName, cover, video }: Props) {
  const { t } = useTranslation();
  const noticeId = useId();
  const [isActive, setIsActive] = useState(false);

  const name = <strong>{firstName}</strong>;
  const playIcon = <PlayCircleIcon size={48} aria-hidden="true" />;
  const notice = !video && <span id={noticeId}>{t("website.meetTheVolunteers.notice")}</span>;
  const title = t(`website.meetTheVolunteers.${video ? "videoTitle" : "frameTitle"}`, { firstName });
  const player = video ? (
    <ReelFrame
      as="video"
      ref={focusPlayer}
      src={getImageUrl(video)}
      poster={cover}
      title={title}
      controls
      autoPlay
      playsInline
    />
  ) : (
    <ReelFrame
      ref={focusPlayer}
      src={`https://www.instagram.com/reel/${id}/embed/`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
      allowFullScreen
    />
  );

  return (
    <ReelViewport>
      {isActive ? (
        player
      ) : (
        <ReelPlaceholder
          type="button"
          aria-label={t(`website.meetTheVolunteers.${video ? "play" : "load"}`, { firstName })}
          aria-describedby={video ? undefined : noticeId}
          onClick={() => setIsActive(true)}
        >
          {cover ? (
            <>
              <ReelCover src={cover} alt="" fill unoptimized />
              <ReelCoverPlayIcon>{playIcon}</ReelCoverPlayIcon>
              <ReelCoverCaption>
                {name}
                {notice}
              </ReelCoverCaption>
            </>
          ) : (
            <>
              {name}
              {playIcon}
              {notice}
            </>
          )}
        </ReelPlaceholder>
      )}
    </ReelViewport>
  );
}
