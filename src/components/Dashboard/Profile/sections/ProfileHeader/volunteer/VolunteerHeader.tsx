"use client";
import { ROUTES } from "@/constants/routes";
import {
  apiPathAgent,
  apiPathVolunteer,
  cacheTTL,
  defaultAvatarVolunteerProfile,
  EMPTY_PLACEHOLDER_VALUE,
} from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { formatDateTime, getImageUrl } from "@/utils";
import { CheckCircleIcon } from "@phosphor-icons/react";
import {
  ApiAgentGet,
  ApiOpportunityVolunteerGet,
  ApiVolunteerGet,
  OpportunityVolunteerStatusType,
  VolunteerStateEngagementType,
  VolunteerStateMatchType,
} from "need4deed-sdk";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { ONETIMER_ACTIVE_COLORS } from "../../../common/statusMaps";
import {
  AgentLink,
  AvatarContainer,
  createVolunteerTypeLabelMap,
  EditButton,
  HeaderCard,
  isActiveFromOnetimer,
  isBriefedAccompanying,
  ProfileStatusBadge,
  ReturnDateText,
  StatusRowField,
} from "../common";
import { ChangeEngagementStatusDialog } from "./ChangeEngagementStatusDialog";
import { ChangeVolunteerOwnerDialog } from "./ChangeVolunteerOwnerDialog";
import { ChangeVolunteerTypeDialog } from "./ChangeVolunteerTypeDialog";
import { createEngagementLabelMap, createMatchLabelMap } from "./constants";
import { useEngagementStatusDialog } from "./useEngagementStatusDialog";
import { useVolunteerOwnerDialog } from "./useVolunteerOwnerDialog";
import { useVolunteerTypeDialog } from "./useVolunteerTypeDialog";
import { useAuth } from "@/hooks/useAuth";
import { formatVolunteerDisplayName } from "@/utils/ngo-volunteer-access";

function deriveMatchStatus(statuses: OpportunityVolunteerStatusType[]): VolunteerStateMatchType {
  if (
    statuses.includes(OpportunityVolunteerStatusType.MATCHED) ||
    statuses.includes(OpportunityVolunteerStatusType.ACTIVE)
  ) {
    return VolunteerStateMatchType.MATCHED;
  }
  if (statuses.includes(OpportunityVolunteerStatusType.PENDING)) return VolunteerStateMatchType.PENDING_MATCH;
  return VolunteerStateMatchType.NO_MATCHES;
}

type Props = {
  volunteer: ApiVolunteerGet;
  canSeeFullName?: boolean;
  canEditStatus?: boolean;
};

export const VolunteerHeader = ({ volunteer, canSeeFullName, canEditStatus }: Props) => {
  const { t, i18n } = useTranslation();
  const dialog = useEngagementStatusDialog(volunteer);
  const volunteerTypeDialog = useVolunteerTypeDialog(volunteer);
  const { isAdmin, isAuthorized, isOwnProfile, isVolunteer, isUserLoaded } = useAuth({ personId: volunteer.person.id });
  const hasEditingRights = isAuthorized || isOwnProfile;
  const canEditVolunteerStatus = canEditStatus ?? isAuthorized;
  const canSeeOwner = isUserLoaded && !isVolunteer;
  const ownerDialog = useVolunteerOwnerDialog(volunteer);

  const { data: owner } = useGetQuery<ApiAgentGet>({
    queryKey: ["agent", String(volunteer.ownerAgentId)],
    apiPath: `${apiPathAgent}/${volunteer.ownerAgentId}`,
    staleTime: cacheTTL,
    enabled: Boolean(volunteer.ownerAgentId) && canSeeOwner,
  });
  const currentOwner = volunteer.ownerAgentId
    ? { id: volunteer.ownerAgentId, title: owner?.title || `#${volunteer.ownerAgentId}` }
    : undefined;

  const { data: opportunitiesData } = useGetQuery<ApiOpportunityVolunteerGet[]>({
    queryKey: ["volunteer-opportunities", String(volunteer.id)],
    apiPath: `${apiPathVolunteer}/${volunteer.id}/opportunity-linked`,
    staleTime: cacheTTL,
    enabled: !!volunteer.id,
  });

  const linkStatuses = (opportunitiesData ?? []).map((o) => o.status);
  const matchStatus = deriveMatchStatus(linkStatuses);
  const hasActiveOpportunity = linkStatuses.includes(OpportunityVolunteerStatusType.ACTIVE);
  const engagementStatus = hasActiveOpportunity ? VolunteerStateEngagementType.ACTIVE : volunteer.statusEngagement;

  const engagementLabelMap = createEngagementLabelMap(t);
  const matchLabelMap = createMatchLabelMap(t);
  const volunteerTypeLabelMap = createVolunteerTypeLabelMap(t);
  const showBriefedCheck = isBriefedAccompanying(volunteer.statusTypes, volunteer.statusCommunication);

  const fullName = formatVolunteerDisplayName(volunteer.person, canSeeFullName ?? hasEditingRights);
  const avatarUrl = getImageUrl(volunteer.person.avatarUrl || defaultAvatarVolunteerProfile);
  const subtitle = `${t("dashboard.volunteerProfile.volunteerHeader.volunteer_since")} ${formatDateTime(volunteer.createdAt)}`;

  const formatDateReturn = (date: Date | undefined): string =>
    `${t("dashboard.volunteerProfile.volunteerHeader.until")} ${date ? date.toLocaleDateString("de-DE") : EMPTY_PLACEHOLDER_VALUE}`;

  const isOnetimerActive = isActiveFromOnetimer(engagementStatus, volunteer.activeFromOnetimer);

  return (
    <HeaderCard
      testId="volunteer-header"
      avatar={
        <AvatarContainer>
          <Image src={avatarUrl} alt={volunteer.person.firstName} fill style={{ objectFit: "cover" }} />
        </AvatarContainer>
      }
      title={fullName}
      subtitle={subtitle}
      after={
        <>
          <ChangeEngagementStatusDialog dialog={dialog} />
          <ChangeVolunteerTypeDialog dialog={volunteerTypeDialog} />
          {isAdmin && <ChangeVolunteerOwnerDialog dialog={ownerDialog} currentOwner={currentOwner} />}
        </>
      }
    >
      <StatusRowField
        title={t("dashboard.volunteerProfile.volunteerHeader.engagementStatus_title")}
        status={engagementStatus}
        label={engagementLabelMap[engagementStatus]}
        extra={
          engagementStatus === VolunteerStateEngagementType.TEMP_UNAVAILABLE && (
            <ReturnDateText>{formatDateReturn(dialog.dateReturn)}</ReturnDateText>
          )
        }
        action={
          canEditVolunteerStatus &&
          !hasActiveOpportunity && (
            <EditButton onClick={dialog.openDialog}>
              {t("dashboard.volunteerProfile.volunteerHeader.change_status")}
            </EditButton>
          )
        }
        backgroundColor={isOnetimerActive ? ONETIMER_ACTIVE_COLORS.background : undefined}
        textColor={isOnetimerActive ? ONETIMER_ACTIVE_COLORS.text : undefined}
        tooltip={isOnetimerActive ? t("dashboard.volunteers.activeFromOnetimer") : undefined}
      />

      <StatusRowField
        title={t("dashboard.volunteerProfile.volunteerHeader.matchStatus_title")}
        status={matchStatus}
        label={matchLabelMap[matchStatus]}
      />

      <StatusRowField
        title={t("dashboard.volunteerProfile.volunteerHeader.volunteerType_title")}
        extra={
          volunteer.statusTypes?.length ? (
            <>
              {volunteer.statusTypes.map((type) => (
                <ProfileStatusBadge key={type} status={type} label={volunteerTypeLabelMap[type]} />
              ))}
              {showBriefedCheck && <CheckCircleIcon size={20} color="var(--color-green-700)" weight="fill" />}
            </>
          ) : undefined
        }
        action={
          canEditVolunteerStatus && (
            <EditButton onClick={volunteerTypeDialog.openDialog}>
              {t("dashboard.volunteerProfile.volunteerHeader.change_volunteerType")}
            </EditButton>
          )
        }
      />

      {canSeeOwner && (
        <StatusRowField
          title={t("dashboard.volunteerProfile.volunteerHeader.owner_title")}
          extra={
            currentOwner ? (
              <AgentLink href={ROUTES.organizationDetail(i18n.language, currentOwner.id)}>
                {currentOwner.title}
              </AgentLink>
            ) : volunteer.linkedAgents?.length ? (
              <span>
                {t("dashboard.volunteerProfile.volunteerHeader.owner_platform")}
                {volunteer.linkedAgents.map((agent) => (
                  <span key={agent.id}>
                    {" · "}
                    <AgentLink href={ROUTES.organizationDetail(i18n.language, Number(agent.id))}>
                      {agent.title}
                    </AgentLink>
                  </span>
                ))}
              </span>
            ) : (
              <span>{t("dashboard.volunteerProfile.volunteerHeader.owner_none")}</span>
            )
          }
          action={
            isAdmin && (
              <EditButton onClick={ownerDialog.openDialog}>
                {t("dashboard.volunteerProfile.volunteerHeader.change_owner")}
              </EditButton>
            )
          }
        />
      )}
    </HeaderCard>
  );
};
