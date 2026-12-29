"use client";

import { InstagramLogoIcon, PlayCircleIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import {
  ReelCover,
  ReelCoverCaption,
  ReelLoadLabel,
  LocalVideo,
  ReelCoverPlayIcon,
  ReelFrame,
  ReelPlaceholder,
  ReelPhoto,
  ReelViewport,
} from "./styles";

type Props = {
  id: string;
  firstName: string;
  cover?: string;
  coverPosition?: string;
  video?: string;
  noticeId?: string;
  onInstagramActivate?: () => void;
};

function focusFrame(frame: HTMLIFrameElement | null) {
  frame?.focus();
}

export function ReelCard({ id, firstName, cover, coverPosition, video, noticeId, onInstagramActivate }: Props) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isActive, setIsActive] = useState(false);

  const name = <strong>{firstName}</strong>;
  const playIcon = video ? <PlayCircleIcon size={48} aria-hidden="true" /> : null;
  const loadLabel = video ? null : (
    <ReelLoadLabel>
      <InstagramLogoIcon size={20} aria-hidden="true" />
      {t("website.meetTheVolunteers.loadButton")}
    </ReelLoadLabel>
  );

  function activate() {
    if (!video) {
      onInstagramActivate?.();
      setIsActive(true);
      return;
    }

    flushSync(() => setIsActive(true));
    const player = videoRef.current;
    player?.focus();
    void player?.play().catch(() => {
      // Native controls remain available if the browser rejects playback.
    });
  }

  return (
    <ReelViewport $playing={isActive}>
      {isActive ? (
        video ? (
          <LocalVideo
            ref={videoRef}
            src={video}
            poster={cover}
            aria-label={t("website.meetTheVolunteers.videoTitle", { firstName })}
            controls
            playsInline
          />
        ) : (
          <ReelFrame
            ref={focusFrame}
            src={`https://www.instagram.com/reel/${id}/embed/`}
            title={t("website.meetTheVolunteers.frameTitle", { firstName })}
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        )
      ) : (
        <ReelPlaceholder
          type="button"
          aria-label={t(video ? "website.meetTheVolunteers.play" : "website.meetTheVolunteers.load", { firstName })}
          aria-describedby={video ? undefined : noticeId}
          onClick={activate}
        >
          {cover ? (
            <>
              <ReelPhoto>
                <ReelCover src={cover} alt="" fill unoptimized $position={coverPosition} />
                {playIcon ? <ReelCoverPlayIcon>{playIcon}</ReelCoverPlayIcon> : null}
                {loadLabel}
              </ReelPhoto>
              <ReelCoverCaption>{name}</ReelCoverCaption>
            </>
          ) : (
            <>
              {name}
              {playIcon}
              {loadLabel}
            </>
          )}
        </ReelPlaceholder>
      )}
    </ReelViewport>
  );
}
