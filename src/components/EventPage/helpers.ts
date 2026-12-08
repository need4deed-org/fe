import { TFunction } from "i18next";
import { EventN4DType } from "need4deed-sdk";

export type ArchiveFilter = "all" | EventN4DType;

export const getEventTypeLabel = (type: EventN4DType, t: TFunction) => {
  return type === EventN4DType.PARTY
    ? t("dashboard.calendar.createForm.typeParty")
    : t("dashboard.calendar.createForm.typeWorkshop");
};
