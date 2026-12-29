import { useAuth } from "@/hooks/useAuth";
import { apiPathOpportunity, cacheTTL } from "@/config/constants";
import { useGetQuery } from "@/hooks";
import { ROUTES } from "@/constants/routes";
import { Heading4, Paragraph } from "@/components/styled/text";
import { ApiOpportunityGet, ApiOpportunityVolunteerGet, OpportunityVolunteerStatusType } from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Accordion } from "../shared/Accordion";
import { getDatePrefixKey } from "../shared/getDatePrefixKey";
import { AccordionActionProps } from "../shared/types";
import OpportunityDetail from "./OpportunityDetail";

type Props = {
  opportunity: ApiOpportunityVolunteerGet;
  currentStatus: OpportunityVolunteerStatusType;
  onWithdraw?: () => void;
  canEditHours?: boolean;
} & AccordionActionProps;

export default function AccordionOpportunity({ opportunity, currentStatus, ...actionProps }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const { isAuthorized } = useAuth();
  const contactId = String(opportunity.opportunityId);
  const { data: contactProfile } = useGetQuery<ApiOpportunityGet>({
    queryKey: ["opportunity", contactId],
    apiPath: `${apiPathOpportunity}/${contactId}`,
    staleTime: cacheTTL,
    enabled: isAuthorized,
    toastOnError: false,
  });
  const contact = isAuthorized ? contactProfile?.contact : undefined;
  const contactText = [contact?.name, contact?.email, contact?.phone].filter(Boolean).join(" · ");

  const handleGoToProfile = () => {
    router.push(ROUTES.opportunityDetail(i18n.language, opportunity.opportunityId));
  };

  const headerLeft = (
    <Heading4 margin={0} color="var(--color-midnight)">
      {opportunity.title}
    </Heading4>
  );

  const hasActions = !!actionProps.onMatch || !!actionProps.onWithdraw;
  const hasActivityLog =
    currentStatus === OpportunityVolunteerStatusType.ACTIVE || currentStatus === OpportunityVolunteerStatusType.PAST;

  return (
    <Accordion
      headerLeft={headerLeft}
      headerContact={
        contactText ? <Paragraph style={{ overflowWrap: "anywhere", minWidth: 0 }}>{contactText}</Paragraph> : undefined
      }
      subtitle={`${t(getDatePrefixKey(currentStatus))} ${new Date(opportunity.updatedAt).toLocaleDateString("de-DE")}`}
      onGoToProfile={handleGoToProfile}
    >
      {hasActions || hasActivityLog ? (
        <OpportunityDetail opportunity={opportunity} currentStatus={currentStatus} {...actionProps} />
      ) : null}
    </Accordion>
  );
}
