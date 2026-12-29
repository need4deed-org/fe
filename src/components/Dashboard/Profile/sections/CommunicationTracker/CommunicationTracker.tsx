import { useCommunicationTracker } from "@/hooks/useCommunicationTracker";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { canModifyVolunteerCommunication } from "@/utils/ngo-volunteer-access";
import { EnvelopeSimple, PencilSimple, Trash } from "@phosphor-icons/react";
import { ApiCommunicationGet } from "need4deed-sdk";
import { EntityType } from "@/components/Dashboard/Profile/types";
import { forwardRef, useImperativeHandle, useState } from "react";
import { useTranslation } from "react-i18next";
import { CommunicationDialog, CommunicationSaveData } from "./CommunicationDialog";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { Button } from "@/components/core/button";
import { EmailDialog } from "./EmailDialog";
import { EmailView } from "./EmailView";
import { SectionWrapper, SectionEmptyState } from "../shared/styles";
import {
  Table,
  TableHeader,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  ActionCell,
  ActionButton,
} from "@/components/core/common/Table";
import {
  CommunicationNote,
  CommunicationNoteLabel,
  CommunicationTableContainer,
  EmailSubject,
  TrackerActions,
} from "./styles";
import { formatDate, getDisplayLabel, getContactMethodLabel, getLoggedByLabel } from "./utils/translations";

type Props = {
  entityId: number;
  entityType: EntityType;
  canEdit: boolean;
  canWriteEmail?: boolean;
};

export type CommunicationTrackerRef = {
  handleAddNew: () => void;
};

export const CommunicationTracker = forwardRef<CommunicationTrackerRef, Props>(function CommunicationTracker(
  { entityId, entityType, canEdit, canWriteEmail = false },
  ref,
) {
  const { t } = useTranslation();
  const currentUser = useCurrentUser(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ApiCommunicationGet | undefined>(undefined);
  const [deleteConfirmEntry, setDeleteConfirmEntry] = useState<ApiCommunicationGet | null>(null);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [openEmailId, setOpenEmailId] = useState<number | null>(null);
  const showWriteEmail = canWriteEmail && entityType === "volunteer";

  const { communications, createCommunication, updateCommunication, deleteCommunication, sendEmail, isSendingEmail } =
    useCommunicationTracker(entityId, entityType);

  const handleAddNew = () => {
    setEditingEntry(undefined);
    setIsDialogOpen(true);
  };

  useImperativeHandle(ref, () => ({
    handleAddNew,
  }));

  const handleEdit = (entry: ApiCommunicationGet) => {
    setEditingEntry(entry);
    setIsDialogOpen(true);
  };

  const handleDelete = (entry: ApiCommunicationGet) => {
    setDeleteConfirmEntry(entry);
  };

  const confirmDelete = () => {
    if (deleteConfirmEntry) {
      deleteCommunication(deleteConfirmEntry.id, {
        onSuccess: () => {
          setDeleteConfirmEntry(null);
        },
      });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmEntry(null);
  };

  const handleSave = (save: CommunicationSaveData) => {
    const onSuccess = () => setIsDialogOpen(false);

    if (save.kind === "update") {
      updateCommunication({ id: save.id, data: save.data }, { onSuccess });
    } else {
      createCommunication(save.data, { onSuccess });
    }
  };

  return (
    <SectionWrapper data-testid="communication-tracker-container" id={"communication-tracker-container"}>
      {showWriteEmail && (
        <TrackerActions>
          <Button
            text={t("dashboard.communicationSection.email.write")}
            onClick={() => setIsEmailDialogOpen(true)}
            backgroundcolor="transparent"
            textColor="var(--color-aubergine)"
            border="var(--border-width-medium) solid var(--color-aubergine)"
          />
        </TrackerActions>
      )}
      {communications.length === 0 ? (
        <SectionEmptyState data-testid="empty-state">
          {t("dashboard.communicationSection.emptyState", "No communications recorded yet")}
        </SectionEmptyState>
      ) : (
        <CommunicationTableContainer data-testid="communications-table">
          <Table>
            <TableHeader>
              <TableHeaderCell>{t("dashboard.communicationSection.typeOfContact")}</TableHeaderCell>
              <TableHeaderCell $maxWidth="310px">
                {t("dashboard.communicationSection.contactMethodLabel")}
              </TableHeaderCell>
              <TableHeaderCell $width="152px">{t("dashboard.communicationSection.date")}</TableHeaderCell>
              <TableHeaderCell $width="140px">{t("dashboard.communicationSection.loggedBy")}</TableHeaderCell>
              {canEdit && (
                <>
                  <TableHeaderCell $width="var(--communication-tracker-action-column-width)"></TableHeaderCell>
                  <TableHeaderCell $width="var(--communication-tracker-action-column-width)"></TableHeaderCell>
                </>
              )}
            </TableHeader>
            <TableBody>
              {communications.map((entry, index) => {
                const isModifiable = canModifyVolunteerCommunication(entry, currentUser);
                return (
                  <TableRow
                    key={entry.id}
                    $isLast={index === communications.length - 1}
                    data-testid={`communication-row-${entry.id}`}
                  >
                    <TableCell>
                      {entry.email ? (
                        <>
                          {t(`dashboard.communicationSection.email.${entry.email.direction}`)}
                          <ActionButton
                            onClick={() => setOpenEmailId(entry.id)}
                            aria-label={t("dashboard.communicationSection.email.open")}
                            data-testid={`open-email-${entry.id}`}
                          >
                            <EnvelopeSimple size={20} weight="regular" />
                          </ActionButton>
                          <EmailSubject>
                            {entry.email.subject || t("dashboard.communicationSection.email.noSubject")}
                          </EmailSubject>
                        </>
                      ) : (
                        getDisplayLabel(t, entry.contactType, entry.communicationType)
                      )}
                      {entry.note?.trim() ? (
                        <CommunicationNote data-testid={`communication-note-${entry.id}`}>
                          <CommunicationNoteLabel>{t("dashboard.communicationSection.note")}:</CommunicationNoteLabel>{" "}
                          {entry.note}
                        </CommunicationNote>
                      ) : null}
                    </TableCell>
                    <TableCell $maxWidth="310px">{getContactMethodLabel(t, entry.contactMethod)}</TableCell>
                    <TableCell $width="152px" $noWrap>
                      {formatDate(entry.date)}
                    </TableCell>
                    <TableCell $width="140px" $noWrap>
                      {entry.userId ? getLoggedByLabel(entry.userId, currentUser) : "-"}
                    </TableCell>
                    {canEdit && (
                      <>
                        <ActionCell>
                          {isModifiable && !entry.email && (
                            <ActionButton onClick={() => handleEdit(entry)} data-testid={`edit-button-${entry.id}`}>
                              <PencilSimple size={20} weight="regular" />
                            </ActionButton>
                          )}
                        </ActionCell>
                        <ActionCell>
                          {isModifiable && (
                            <ActionButton onClick={() => handleDelete(entry)} data-testid={`delete-button-${entry.id}`}>
                              <Trash size={20} weight="regular" />
                            </ActionButton>
                          )}
                        </ActionCell>
                      </>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CommunicationTableContainer>
      )}

      <CommunicationDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSave}
        initialData={editingEntry}
      />

      {isEmailDialogOpen && (
        <EmailDialog
          onClose={() => setIsEmailDialogOpen(false)}
          onSend={(email) => sendEmail(email, { onSuccess: () => setIsEmailDialogOpen(false) })}
          isSending={isSendingEmail}
        />
      )}

      {openEmailId !== null && <EmailView communicationId={openEmailId} onClose={() => setOpenEmailId(null)} />}

      {deleteConfirmEntry && (
        <ConfirmationDialog
          title={t("dashboard.communicationSection.deleteConfirmTitle")}
          message={t("dashboard.communicationSection.deleteConfirmText", {
            entryType: getDisplayLabel(t, deleteConfirmEntry.contactType, deleteConfirmEntry.communicationType),
          })}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </SectionWrapper>
  );
});
