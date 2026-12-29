import { communicationsQuery } from "@/hooks/useCommunicationTracker";
import { useGetQuery } from "@/hooks/useGetQuery";
import { NoteIcon } from "@phosphor-icons/react";
import { ApiCommunicationGet } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import { formatDate, getDisplayLabel } from "../CommunicationTracker/utils/translations";
import { InfoSection } from "../shared/InfoSection";
import { getOpportunityEmailNotes } from "./get-opportunity-email-notes";
import { EmailNoteItem, EmailNoteList, EmailNoteMeta, EmailNoteText } from "./styles";

type Props = {
  volunteerId: number;
  opportunityId: number;
};

export function VolunteerEmailNotes({ volunteerId, opportunityId }: Props) {
  const { t } = useTranslation();
  const { queryKey, apiPath } = communicationsQuery("volunteer", volunteerId);
  const { data: communications = [] } = useGetQuery<ApiCommunicationGet[]>({
    queryKey,
    apiPath,
    toastOnError: false,
  });
  const notes = getOpportunityEmailNotes(communications, opportunityId);

  if (notes.length === 0) return null;

  return (
    <InfoSection icon={NoteIcon} title={t("dashboard.opportunities.emailNotes")}>
      <EmailNoteList data-testid="volunteer-email-notes">
        {notes.map((entry) => (
          <EmailNoteItem key={entry.id} data-testid={`volunteer-email-note-${entry.id}`}>
            <EmailNoteMeta>
              {formatDate(entry.date)} · {getDisplayLabel(t, entry.contactType, entry.communicationType)}
            </EmailNoteMeta>
            <EmailNoteText>{entry.note}</EmailNoteText>
          </EmailNoteItem>
        ))}
      </EmailNoteList>
    </InfoSection>
  );
}
