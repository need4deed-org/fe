import { ROUTES } from "@/constants/routes";
import { EmailNoteControl, MatchHandler } from "../shared/types";
import { CirclePic } from "@/components/styled/img";
import { Heading4 } from "@/components/styled/text";
import { defaultAvatarURL } from "@/config/constants";
import { getImageUrl } from "@/utils";
import { OpportunityVolunteerStatusType, UserRole } from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { ProfileStatusBadge } from "../ProfileHeader/common";
import { Accordion } from "../shared/Accordion";
import { getDatePrefixKey } from "../shared/getDatePrefixKey";
import { createEngagementStatusLabelMap, createStatusLabelMap, MappedVolunteerAgent } from "./types";
import { VolunteerDetail } from "./VolunteerDetail";
import { isMaskedName } from "@/utils/masked-name";
import { useCurrentUser } from "@/hooks/useCurrentUser";

type Props = {
  volunteer: MappedVolunteerAgent;
  currentStatus: OpportunityVolunteerStatusType;
  onMatch: MatchHandler;
  emailNote: EmailNoteControl;
  onNotAMatch: () => void;
  onMarkAsActive: () => void;
  onMarkAsPast: () => void;
};

export const AccordionVolunteer = ({
  volunteer,
  currentStatus,
  onMatch,
  emailNote,
  onNotAMatch,
  onMarkAsActive,
  onMarkAsPast,
}: Props) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const handleGoToProfile = () => {
    router.push(ROUTES.volunteerDetail(i18n.language, volunteer.volunteerId));
  };

  const viewer = useCurrentUser();
  const isStaffViewer = viewer?.role === UserRole.COORDINATOR || viewer?.role === UserRole.ADMIN;
  const isHidden = isStaffViewer && isMaskedName(volunteer?.name);
  const engagementStatusLabels = createEngagementStatusLabelMap(t);
  const statusLabels = createStatusLabelMap(t);

  const headerLeft = (
    <>
      <CirclePic src={getImageUrl((!isHidden && volunteer?.avatarUrl) || defaultAvatarURL)} size="40px" />
      <Heading4 margin={0} color="var(--color-midnight)">
        {isHidden ? t("dashboard.opportunities.otherNgoVolunteer") : volunteer?.name}
      </Heading4>
      <ProfileStatusBadge status={volunteer?.engagement} label={engagementStatusLabels[volunteer?.engagement]} />
      {volunteer?.volunteeringTypes?.map((type) => (
        <ProfileStatusBadge key={type} status={type} label={statusLabels[type]} />
      ))}
    </>
  );

  return (
    <Accordion
      data-testid="volunteer-accordion"
      headerLeft={headerLeft}
      subtitle={`${t(getDatePrefixKey(currentStatus))} ${new Date(volunteer.updatedAt).toLocaleDateString("de-DE")}`}
      onGoToProfile={isHidden ? undefined : handleGoToProfile}
    >
      {!isHidden && (
        <VolunteerDetail
          volunteer={volunteer}
          currentStatus={currentStatus}
          onMatch={onMatch}
          emailNote={emailNote}
          onNotAMatch={onNotAMatch}
          onMarkAsActive={onMarkAsActive}
          onMarkAsPast={onMarkAsPast}
        />
      )}
    </Accordion>
  );
};
