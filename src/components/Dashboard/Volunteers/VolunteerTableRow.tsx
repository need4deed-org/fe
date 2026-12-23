"use client";

import { ROUTES } from "@/constants/routes";
import type {
  createEngagementStatusLabelMap,
  createMatchStatusLabelMap,
  createStatusLabelMap,
} from "@/components/Dashboard/Profile/sections/VolunteerAgents/types";
import { ClickableRow, TableCell, TruncatedText } from "@/components/core/common/Table";
import { CirclePic } from "@/components/styled/img";
import { defaultAvatarURL } from "@/config/constants";
import { getImageUrl } from "@/utils";
import { ApiVolunteerGetList, Lang } from "need4deed-sdk";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { getVolunteerColWidths } from "./volunteerTableColumns";
import { getFirstName, getVolunteerTableLanguages, putSelectedFirst, truncateList } from "./helpers";
import { languageToIsoCode } from "../NewOpportunity/helper";
import { GermanProficiencyMarker } from "./german-proficiency";
import { CopyEmail } from "../common/CopyEmail";
import { CheckCircleIcon } from "@phosphor-icons/react";
import { isActiveFromOnetimer, isBriefedAccompanying } from "../Profile/sections/ProfileHeader/common";
import { EngagementCell, FullCellTooltip } from "./styles";

interface TableRowProps {
  volunteer: ApiVolunteerGetList;
  isLast: boolean;
  engagementLabels: ReturnType<typeof createEngagementStatusLabelMap>;
  typeLabels: ReturnType<typeof createStatusLabelMap>;
  matchLabels: ReturnType<typeof createMatchStatusLabelMap>;
  opportunityId?: string;
  canSeeContactColumns: boolean;
  selectedDistrictIds: number[];
}

export function VolunteerTableRow({
  volunteer,
  isLast,
  engagementLabels,
  typeLabels,
  matchLabels,
  opportunityId,
  canSeeContactColumns,
  selectedDistrictIds,
}: TableRowProps) {
  const { t, i18n } = useTranslation();
  const VOLUNTEER_COL_WIDTHS = getVolunteerColWidths(canSeeContactColumns);

  const { id, name, avatarUrl, statusEngagement, statusTypes, languages, locations, activeFromOnetimer } = volunteer;
  const ext = volunteer as ApiVolunteerGetList & {
    statusMatch?: import("need4deed-sdk").VolunteerStateMatchType;
    email?: string;
    statusCommunication?: import("need4deed-sdk").VolunteerStateCommunicationType;
  };
  const { statusMatch, email, statusCommunication } = ext;

  const displayedLanguages = getVolunteerTableLanguages(languages);

  const districtTitles = putSelectedFirst(locations, (loc) => selectedDistrictIds.includes(loc?.id))
    .map((loc) => (typeof loc === "string" ? loc : loc?.title))
    .filter(Boolean) as string[];
  const abbreviatedDistricts = districtTitles.map((title) => {
    if (title.includes("-")) {
      const abbreviation = title
        .split("-")
        .filter((word) => word.trim())
        .map((word) => word.trim()[0])
        .join("-");
      return abbreviation.toUpperCase();
    }
    return title;
  });
  const districtText = truncateList(abbreviatedDistricts, 1) || "—";
  const showBriefedCheck = isBriefedAccompanying(statusTypes, statusCommunication);

  const params = opportunityId ? `?opportunity=${opportunityId}` : "";
  const profileUrl = id ? `${ROUTES.volunteerDetail(i18n.language, id)}${params}` : "";

  const isOnetimerActive = isActiveFromOnetimer(statusEngagement, activeFromOnetimer);

  return (
    <ClickableRow as={Link} href={profileUrl} $isLast={isLast} data-testid={`volunteer-row-${id}`}>
      <TableCell $width={VOLUNTEER_COL_WIDTHS.name} data-testid={`volunteer-name-${id}`}>
        <CirclePic src={getImageUrl(avatarUrl || defaultAvatarURL)} size="32px" />
        <TruncatedText>{getFirstName(name)}</TruncatedText>
      </TableCell>
      <TableCell $width={VOLUNTEER_COL_WIDTHS.type} $noWrap $align="space-between" data-testid={`volunteer-type-${id}`}>
        <TruncatedText>
          {statusTypes?.length ? statusTypes.map((type) => typeLabels[type]).join(", ") : "—"}
        </TruncatedText>
        {showBriefedCheck && (
          <CheckCircleIcon size={18} color="var(--color-green-700)" weight="fill" style={{ flexShrink: 0 }} />
        )}
      </TableCell>
      <EngagementCell
        $isOnetimerActive={isOnetimerActive}
        $width={VOLUNTEER_COL_WIDTHS.engagement}
        $noWrap
        data-testid={`volunteer-engagement-${id}`}
      >
        {isOnetimerActive ? (
          <FullCellTooltip text={t("dashboard.volunteers.activeFromOnetimer")}>
            <TruncatedText>{statusEngagement ? engagementLabels[statusEngagement] : "—"}</TruncatedText>
          </FullCellTooltip>
        ) : (
          <TruncatedText>{statusEngagement ? engagementLabels[statusEngagement] : "—"}</TruncatedText>
        )}
      </EngagementCell>

      <TableCell $width={VOLUNTEER_COL_WIDTHS.matching} $noWrap data-testid={`volunteer-match-${id}`}>
        <TruncatedText>{statusMatch ? matchLabels[statusMatch] : "—"}</TruncatedText>
      </TableCell>
      <TableCell $width={VOLUNTEER_COL_WIDTHS.language} $noWrap data-testid={`volunteer-language-${id}`}>
        <TruncatedText>
          {displayedLanguages.length
            ? displayedLanguages.map(({ id, title, proficiency }, index) => (
                <span key={`${id}-${index}`}>
                  {index === 0 ? "" : ", "}
                  {languageToIsoCode(title) === Lang.DE && proficiency ? (
                    <>
                      <GermanProficiencyMarker proficiency={proficiency} />{" "}
                    </>
                  ) : null}
                  {title}
                </span>
              ))
            : "—"}
        </TruncatedText>
      </TableCell>
      <TableCell $width={VOLUNTEER_COL_WIDTHS.district} $noWrap data-testid={`volunteer-district-${id}`}>
        <TruncatedText>{districtText}</TruncatedText>
      </TableCell>
      {canSeeContactColumns && (
        <TableCell
          $width={VOLUNTEER_COL_WIDTHS.email}
          $noWrap
          $align="space-between"
          data-testid={`volunteer-email-${id}`}
        >
          <TruncatedText>{email || "—"}</TruncatedText>
          {email && <CopyEmail email={email} name={name} />}
        </TableCell>
      )}
    </ClickableRow>
  );
}
