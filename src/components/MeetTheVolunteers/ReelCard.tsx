"use client";

import { PlayCircleIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ReelFrame, ReelPlaceholder, ReelViewport } from "./styles";

type Props = { id: string; firstName: string };

function focusFrame(frame: HTMLIFrameElement | null) {
  frame?.focus();
}

export function ReelCard({ id, firstName }: Props) {
  const { t } = useTranslation();
  const noticeId = useId();
  const [isActive, setIsActive] = useState(false);

  return (
    <ReelViewport>
      {isActive ? (
        <ReelFrame
          ref={focusFrame}
          src={`https://www.instagram.com/reel/${id}/embed/`}
          title={t("website.meetTheVolunteers.frameTitle", { firstName })}
        />
      ) : (
        <ReelPlaceholder
          type="button"
          aria-label={t("website.meetTheVolunteers.load", { firstName })}
          aria-describedby={noticeId}
          onClick={() => setIsActive(true)}
        >
          <strong>{firstName}</strong>
          <PlayCircleIcon size={48} aria-hidden="true" />
          <span id={noticeId}>{t("website.meetTheVolunteers.notice")}</span>
        </ReelPlaceholder>
      )}
    </ReelViewport>
  );
}
