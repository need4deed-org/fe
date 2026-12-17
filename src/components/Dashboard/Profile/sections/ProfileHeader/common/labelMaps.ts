import { TFunction } from "i18next";
import {
  OpportunityType,
  VolunteerStateCommunicationType,
  VolunteerStateEngagementType,
  VolunteerStateTypeType,
  VolunteerType,
} from "need4deed-sdk";

export const ONETIMER_ACTIVE_COLORS = {
  background: "var(--color-midnight)",
  text: "var(--color-white)",
};

export const isActiveFromOnetimer = (
  statusEngagement: VolunteerStateEngagementType | undefined,
  activeFromOnetimer: boolean | undefined,
): boolean => statusEngagement === VolunteerStateEngagementType.ACTIVE && Boolean(activeFromOnetimer);

export const isBriefedAccompanying = (
  types: readonly VolunteerType[] | null | undefined,
  statusCommunication: VolunteerStateCommunicationType | null | undefined,
): boolean =>
  !!types?.includes(OpportunityType.ACCOMPANYING) && statusCommunication === VolunteerStateCommunicationType.BRIEFED;

export const createVolunteerTypeLabelMap = (t: TFunction): Record<VolunteerStateTypeType, string> => ({
  [VolunteerStateTypeType.ACCOMPANYING]: t(
    "dashboard.volunteerProfile.volunteerHeader.volunteerType_options.accompanying",
  ),
  [VolunteerStateTypeType.REGULAR]: t("dashboard.volunteerProfile.volunteerHeader.volunteerType_options.regular"),
  [VolunteerStateTypeType.EVENTS]: t("dashboard.volunteerProfile.volunteerHeader.volunteerType_options.events"),
  [VolunteerStateTypeType.REGULAR_ACCOMPANYING]: t(
    "dashboard.volunteerProfile.volunteerHeader.volunteerType_options.regular-accompanying",
  ),
});
