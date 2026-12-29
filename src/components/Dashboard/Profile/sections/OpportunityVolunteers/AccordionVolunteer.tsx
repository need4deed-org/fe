import { apiPathVolunteer, cacheTTL } from "@/config/constants";
import { useGetQuery } from "@/hooks";
import { ROUTES } from "@/constants/routes";
import { EmailNoteControl, MatchHandler } from "../shared/types";
import { CheckCircleIcon, Plus } from "@phosphor-icons/react";
import { Heading4, Paragraph } from "@/components/styled/text";
import { defaultAvatarVolunteerProfile } from "@/config/constants";
import { getImageUrl } from "@/utils";
import { useActivityLog } from "@/hooks/useActivityLog";
import { ApiVolunteerGet, ApiVolunteerOpportunityGet, OpportunityVolunteerStatusType, UserRole } from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityLogDialog } from "../ActivityLog/ActivityLogDialog";
import { AddEntryButton } from "../ActivityLog/styles";
import { ActivityLogFormData } from "../ActivityLog/types";
import { isBriefedAccompanying } from "../ProfileHeader/common";
import { createVolunteerTypeLabelMap } from "../ProfileHeader/common/labelMaps";
import { createEngagementLabelMap } from "../ProfileHeader/volunteer/constants";
import StatusBadge from "../../common/StatusBadge";
import { Accordion } from "../shared/Accordion";
import { getDatePrefixKey } from "../shared/getDatePrefixKey";
import { AvatarImg } from "./styles";
import VolunteerDetail from "./VolunteerDetail";
import { isMaskedName } from "@/utils/masked-name";
import { useCurrentUser } from "@/hooks/useCurrentUser";

type Props = {
  volunteer: ApiVolunteerOpportunityGet;
  currentStatus: OpportunityVolunteerStatusType;
  hasEditingRights: boolean;
  canEditHours?: boolean;
  onMatch: MatchHandler;
  emailNote: EmailNoteControl;
  onNotAMatch: () => void;
  onMarkAsActive: () => void;
  onMarkAsPast: () => void;
};

function AddActivityLogDialog({
  opportunityVolunteerId,
  onClose,
}: {
  opportunityVolunteerId: number;
  onClose: () => void;
}) {
  const { entries, createEntry, isCreating } = useActivityLog(opportunityVolunteerId);

  const handleSave = (data: ActivityLogFormData) => {
    createEntry({ date: data.date, hours: data.hours }, { onSuccess: onClose });
  };

  return (
    <ActivityLogDialog
      isOpen
      onClose={onClose}
      onSave={handleSave}
      isSaving={isCreating}
      loggedDays={entries.map((entry) => String(entry.date).slice(0, 10))}
    />
  );
}

export const AccordionVolunteer = ({
  volunteer,
  currentStatus,
  hasEditingRights,
  canEditHours = hasEditingRights,
  onMatch,
  emailNote,
  onNotAMatch,
  onMarkAsActive,
  onMarkAsPast,
}: Props) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { volunteerId, name, avatarUrl, engagement, volunteeringTypes, communication } = volunteer;

  const viewer = useCurrentUser();
  const isStaffViewer = viewer?.role === UserRole.COORDINATOR || viewer?.role === UserRole.ADMIN;
  const isHidden = isStaffViewer && isMaskedName(name);
  const displayName = isHidden ? t("dashboard.opportunities.otherNgoVolunteer") : name;
  const canAddEntry = !isHidden && canEditHours && currentStatus === OpportunityVolunteerStatusType.ACTIVE;
  const showBriefedCheck = isBriefedAccompanying(volunteeringTypes, communication);

  const contactId = String(volunteerId);
  const { data: contactProfile } = useGetQuery<ApiVolunteerGet>({
    queryKey: ["volunteer", contactId],
    apiPath: `${apiPathVolunteer}/${contactId}`,
    staleTime: cacheTTL,
    enabled: isStaffViewer && !isHidden,
    toastOnError: false,
  });
  const contact = isStaffViewer && !isHidden ? contactProfile?.person : undefined;
  const contactText = [contact?.email, contact?.phone].filter(Boolean).join(" · ");

  const handleGoToProfile = () => {
    router.push(ROUTES.volunteerDetail(i18n.language, volunteerId));
  };

  const resolvedAvatarUrl = getImageUrl((!isHidden && avatarUrl) || defaultAvatarVolunteerProfile);

  const headerLeft = (
    <>
      <AvatarImg src={resolvedAvatarUrl} alt={displayName} />
      <Heading4 margin={0} color="var(--color-midnight)">
        {displayName}
      </Heading4>
      <StatusBadge status={engagement} label={engagement && createEngagementLabelMap(t)[engagement]} />
      {volunteeringTypes?.map((type) => (
        <StatusBadge key={type} status={type} label={createVolunteerTypeLabelMap(t)[type]} />
      ))}
      {showBriefedCheck && <CheckCircleIcon size={20} color="var(--color-green-700)" weight="fill" />}
    </>
  );

  return (
    <>
      <Accordion
        data-testid="volunteer-accordion"
        headerLeft={headerLeft}
        headerContact={
          contactText ? (
            <Paragraph style={{ overflowWrap: "anywhere", minWidth: 0 }}>{contactText}</Paragraph>
          ) : undefined
        }
        headerAction={
          canAddEntry && (
            <AddEntryButton type="button" onClick={() => setIsDialogOpen(true)} data-testid="volunteer-row-add-entry">
              <Plus size={20} weight="bold" aria-hidden="true" />
              {t("dashboard.activityLog.addHours")}
            </AddEntryButton>
          )
        }
        subtitle={`${t(getDatePrefixKey(currentStatus))} ${new Date(volunteer.updatedAt).toLocaleDateString("de-DE")}`}
        onGoToProfile={isHidden ? undefined : handleGoToProfile}
      >
        {!isHidden && (
          <VolunteerDetail
            volunteer={volunteer}
            currentStatus={currentStatus}
            hasEditingRights={hasEditingRights}
            canEditHours={canEditHours}
            onMatch={onMatch}
            emailNote={emailNote}
            onNotAMatch={onNotAMatch}
            onMarkAsActive={onMarkAsActive}
            onMarkAsPast={onMarkAsPast}
          />
        )}
      </Accordion>
      {canAddEntry && isDialogOpen && (
        <AddActivityLogDialog opportunityVolunteerId={volunteer.id} onClose={() => setIsDialogOpen(false)} />
      )}
    </>
  );
};
