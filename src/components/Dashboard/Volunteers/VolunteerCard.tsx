import { ROUTES } from "@/constants/routes";
import { CheckCircleIcon, CheckIcon, FlagIcon, HourglassIcon, SealCheckIcon, SparkleIcon } from "@phosphor-icons/react";
import {
  ApiVolunteerGetList,
  OpportunityType,
  VolunteerStateCommunicationType,
  VolunteerStateEngagementType,
  VolunteerStateMatchType,
} from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { JSX } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { Tags } from "@/components/core/common";
import { BaseCard } from "@/components/styled/container";
import { CirclePic } from "@/components/styled/img";
import { Paragraph } from "@/components/styled/text";
import { defaultAvatarURL } from "@/config/constants";
import { getImageUrl } from "@/utils";
import { ONETIMER_ACTIVE_COLORS } from "../Profile/common/statusMaps";
import { isActiveFromOnetimer, isBriefedAccompanying } from "../Profile/sections/ProfileHeader/common";
import { formatAvailabilityItem } from "../Profile/sections/VolunteerProfile/formatters";
import CardDetail from "./CardDetail";
import { getFirstName, getTopLanguages, getNormalizedVolunteer, putSelectedFirst, truncateList } from "./helpers";
import { IconName } from "./icon";
import { Tooltip } from "../common/ActionButtonWithTooltip/Tooltip";

interface Props {
  volunteer: ApiVolunteerGetList;
  opportunityId?: string;
  selectedDistrictIds?: number[];
}

export function VolunteerCard({ volunteer, opportunityId, selectedDistrictIds = [] }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const {
    id,
    name,
    languages,
    activities,
    skills,
    locations,
    availability,
    avatarUrl,
    statusEngagement,
    statusTypes,
    activeFromOnetimer,
  } = getNormalizedVolunteer({
    ...volunteer,
    locations: putSelectedFirst(volunteer.locations, (loc) => selectedDistrictIds.includes(loc.id)),
  });

  const { statusCommunication, statusMatch } = volunteer as ApiVolunteerGetList & {
    statusCommunication?: VolunteerStateCommunicationType;
    statusMatch?: VolunteerStateMatchType;
  };

  const showBriefedCheck = isBriefedAccompanying(statusTypes, statusCommunication);

  const MAX_CARD_ITEMS = 2;

  const topLanguages = getTopLanguages(languages, MAX_CARD_ITEMS);
  const languageOverflow = languages.length - topLanguages.length;

  const isOnetimerActive = isActiveFromOnetimer(statusEngagement, activeFromOnetimer);
  const statusEngagementColor = isOnetimerActive
    ? ONETIMER_ACTIVE_COLORS.text
    : stateEngagementColorMap[statusEngagement];
  const statusEngagementIcon = isOnetimerActive ? (
    <SealCheckIcon size={18} color={statusEngagementColor} />
  ) : (
    stateEngagementIconMap[statusEngagement]
  );

  const allAvailabilities = availability
    .filter((a): a is typeof a & { day: string; daytime: string } => Boolean(a.day && a.daytime))
    .map((a) => formatAvailabilityItem(a.day, a.daytime, t));
  const availabilities = allAvailabilities.slice(0, MAX_CARD_ITEMS);
  const availabilityOverflow = allAvailabilities.length - availabilities.length;

  const handleCardClick = () => {
    if (!id) return;

    const params = opportunityId ? `?opportunity=${opportunityId}` : "";
    router.push(`${ROUTES.volunteerDetail(i18n.language, id)}${params}`);
  };

  const statusEngagementBadge = statusEngagement ? (
    <StatusDiv $isOnetimerActive={isOnetimerActive}>
      {statusEngagementIcon}

      <Paragraph
        fontWeight="var(--dashboard-volunteers-card-status-fontWeight)"
        fontSize="var(--dashboard-volunteers-card-status-fontSize)"
        lineheight="var(--dashboard-volunteers-card-status-lineHeight)"
        color={statusEngagementColor}
      >
        {statusEngagement.toUpperCase()}
      </Paragraph>
    </StatusDiv>
  ) : null;

  return (
    <Card onClick={handleCardClick}>
      <StatusTagsDiv>
        <>
          {isOnetimerActive && statusEngagementBadge ? (
            <Tooltip text={t("dashboard.volunteers.activeFromOnetimer")}>{statusEngagementBadge}</Tooltip>
          ) : (
            statusEngagementBadge
          )}

          {statusTypes?.map((type) => (
            <TagDiv key={type} data-testid={`volunteer-card-type-${type}`}>
              <Paragraph
                fontWeight="var(--dashboard-volunteers-card-tag-fontWeight)"
                fontSize="var(--dashboard-volunteers-card-status-fontSize)"
                lineheight="var(--dashboard-volunteers-card-tag-lineHeight)"
              >
                {type.toUpperCase()}
              </Paragraph>
              <SparkleIcon size={18} color="var(--color-midnight)" />
              {showBriefedCheck && type === OpportunityType.ACCOMPANYING && (
                <CheckCircleIcon size={18} color="var(--color-green-700)" weight="fill" />
              )}
            </TagDiv>
          ))}

          {statusMatch && (
            <StatusDiv>
              <Paragraph
                fontWeight="var(--dashboard-volunteers-card-status-fontWeight)"
                fontSize="var(--dashboard-volunteers-card-status-fontSize)"
                lineheight="var(--dashboard-volunteers-card-status-lineHeight)"
                color={stateMatchColorMap[statusMatch]}
              >
                {t(`dashboard.volunteers.matchStatus.${statusMatch}`)}
              </Paragraph>
            </StatusDiv>
          )}
        </>
      </StatusTagsDiv>

      <ProfileDiv>
        <CirclePic src={getImageUrl(avatarUrl || defaultAvatarURL)} size="64px" />
        <Paragraph
          fontWeight="var(--dashboard-volunteers-card-profile-fontWeight)"
          fontSize="var(--dashboard-volunteers-card-profile-fontSize)"
          lineheight="var(--dashboard-volunteers-card-profile-lineHeight)"
        >
          {getFirstName(name)}
        </Paragraph>
      </ProfileDiv>

      <CardDetail header={t("dashboard.volunteers.languages")} iconName={IconName.Translate}>
        <CardParagraph text={topLanguages.join(", ") + (languageOverflow > 0 ? ` +${languageOverflow}` : "") || "—"} />
      </CardDetail>

      <CardDetail header={t("dashboard.volunteers.activities")} iconName={IconName.ShootingStar}>
        <Tags tags={activities} max={MAX_CARD_ITEMS} />
      </CardDetail>

      <CardDetail header={t("dashboard.volunteers.skillsExperience")} iconName={IconName.Wrench}>
        <Tags tags={skills} backgroundColor="var(--color-white)" icon={<CheckIcon size={18} />} max={MAX_CARD_ITEMS} />
      </CardDetail>

      <CardDetail header={t("dashboard.volunteers.preferredAvailability")} iconName={IconName.CalendarDots}>
        {availabilities.map((a) => (
          <LanguageDetailContainer key={a}>
            <CardParagraph text={a} />
          </LanguageDetailContainer>
        ))}
        {availabilityOverflow > 0 && <CardParagraph text={`+${availabilityOverflow}`} />}
      </CardDetail>

      <CardDetail header={t("dashboard.volunteers.preferredDistricts")} iconName={IconName.MapPin}>
        <CardParagraph text={truncateList(locations, MAX_CARD_ITEMS) || "—"} />
      </CardDetail>
    </Card>
  );
}

export default VolunteerCard;

const stateMatchColorMap: Record<VolunteerStateMatchType, string> = {
  [VolunteerStateMatchType.NO_MATCHES]: "var(--color-grey-700)",
  [VolunteerStateMatchType.PENDING_MATCH]: "var(--color-blue-700)",
  [VolunteerStateMatchType.MATCHED]: "var(--color-green-700)",
  [VolunteerStateMatchType.NEEDS_REMATCH]: "var(--color-red-700)",
  [VolunteerStateMatchType.PAST]: "var(--color-grey-700)",
};

const stateEngagementColorMap: Record<VolunteerStateEngagementType, string> = {
  [VolunteerStateEngagementType.NEW]: "var(--color-red-500)",
  [VolunteerStateEngagementType.ACTIVE]: "var(--color-green-700)",
  [VolunteerStateEngagementType.AVAILABLE]: "var(--color-green-700)",
  [VolunteerStateEngagementType.TEMP_UNAVAILABLE]: "var(--color-red-700)",
  [VolunteerStateEngagementType.INACTIVE]: "var(--color-grey-700)",
  [VolunteerStateEngagementType.UNRESPONSIVE]: "var(--color-500-200)",
};

const stateEngagementIconMap: Record<VolunteerStateEngagementType, JSX.Element> = {
  [VolunteerStateEngagementType.NEW]: (
    <HourglassIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.NEW]} />
  ),
  [VolunteerStateEngagementType.ACTIVE]: (
    <SealCheckIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.ACTIVE]} />
  ),
  [VolunteerStateEngagementType.TEMP_UNAVAILABLE]: (
    <FlagIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.TEMP_UNAVAILABLE]} />
  ),
  [VolunteerStateEngagementType.AVAILABLE]: (
    <HourglassIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.AVAILABLE]} />
  ),
  [VolunteerStateEngagementType.INACTIVE]: (
    <FlagIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.INACTIVE]} />
  ),
  [VolunteerStateEngagementType.UNRESPONSIVE]: (
    <FlagIcon size={18} color={stateEngagementColorMap[VolunteerStateEngagementType.INACTIVE]} />
  ),
};

interface CardParagraphProps {
  text: string;
  isBold?: boolean;
}

export const CardParagraph = ({ text, isBold }: CardParagraphProps) => (
  <Paragraph
    fontWeight={`var(--dashboard-volunteers-card-paragraph-fontWeight${isBold ? "-bold" : ""})`}
    fontSize="var(--dashboard-volunteers-card-paragraph-fontSize)"
    lineheight="var(--dashboard-volunteers-card-paragraph-lineHeight)"
  >
    {text}
  </Paragraph>
);

const Card = styled(BaseCard)`
  background-color: var(--color-orchid-subtle);
  width: var(--dashboard-volunteers-card-width);
  height: var(--dashboard-volunteers-card-height);
  gap: var(--dashboard-volunteers-card-gap);
  padding: var(--dashboard-volunteers-card-padding);
  transition:
    transform 0.3s ease-in-out,
    box-shadow 0.3s ease-in-out;
  cursor: pointer;

  &:hover {
    background-color: var(--color-orchid);
  }
`;

const StatusTagsDiv = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--dashboard-volunteers-card-status-tags-div-gap);
  margin-top: var(--dashboard-volunteers-card-status-tags-div-margin-top);
`;

const StatusDiv = styled.div<{ $isOnetimerActive?: boolean }>`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${(props) => (props.$isOnetimerActive ? ONETIMER_ACTIVE_COLORS.background : "var(--color-white)")};
  height: var(--dashboard-volunteers-card-status-div-height);
  border-bottom-left-radius: var(--dashboard-volunteers-card-status-div-bordor-bottom);
  border-bottom-right-radius: var(--dashboard-volunteers-card-status-div-bordor-bottom);
  gap: var(--dashboard-volunteers-card-status-div-gap);
  padding: var(--dashboard-volunteers-card-status-div-padding);
`;

const TagDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: var(--color-green-200);
  height: var(--dashboard-volunteers-card-status-div-height);
  border-bottom-left-radius: var(--dashboard-volunteers-card-status-div-bordor-bottom);
  border-bottom-right-radius: var(--dashboard-volunteers-card-status-div-bordor-bottom);
  padding: var(--dashboard-volunteers-card-tag-div-padding);
  gap: var(--dashboard-volunteers-card-tag-div-gap);
`;

const ProfileDiv = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--dashboard-volunteers-card-profile-div-gap);
`;

const LanguageDetailContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: var(--dashboard-volunteers-card-detail-gap);
`;
