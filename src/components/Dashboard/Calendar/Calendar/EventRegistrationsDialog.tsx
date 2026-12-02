import { Checkbox } from "@/components/core/buttons/Checkbox/Checkbox";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import {
  ActionCell,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHeader,
  TableHeaderCell,
  TableRow,
  WrappedText,
} from "@/components/core/common/Table";
import { Modal } from "@/components/core/modal/Modal";
import { ActionButtonWithTooltip } from "@/components/Dashboard/common/ActionButtonWithTooltip";
import { CsvExportButton } from "@/components/Dashboard/common/CsvExportButton";
import { Heading3, Paragraph } from "@/components/styled/text";
import { ROUTES } from "@/constants/routes";
import { apiPathEvent } from "@/config/constants";
import { useCsvExport } from "@/hooks/useCsvExport";
import { useDeleteRegistration, useEventRegistrations, useSetAttended } from "@/hooks/useEventRegistrations";
import { TrashIcon } from "@phosphor-icons/react";
import type { ApiEventN4DGetList, ApiEventN4DRegistrationGet } from "need4deed-sdk";
import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

type Props = {
  event: ApiEventN4DGetList;
  onClose: () => void;
};

const Summary = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: var(--spacing-12) 0;
`;

export function EventRegistrationsDialog({ event, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useEventRegistrations(event.id);
  const { mutate: setAttended, isPending: isSavingAttended } = useSetAttended();
  const { mutate: exportCsv, isPending: isExporting } = useCsvExport();
  const { mutate: deleteRegistration, isPending: isDeleting } = useDeleteRegistration();
  const [toDelete, setToDelete] = useState<ApiEventN4DRegistrationGet | null>(null);
  const registrations = data?.registrations ?? [];
  const signUpQuestion = event.signUpQuestion?.trim();

  const volunteerCell = (registration: ApiEventN4DRegistrationGet) => {
    if (!registration.isVolunteer) return t("eventRegistration.no");
    const kinds = registration.volunteerTypes.map((type) => t(`eventRegistration.volunteerTypes.${type}`)).join(", ");
    const label = kinds || t("eventRegistration.yes");
    return registration.volunteerId ? (
      <Link href={ROUTES.volunteerDetail(i18n.language, registration.volunteerId)}>{label}</Link>
    ) : (
      label
    );
  };

  return (
    <Modal isOpen onClose={onClose}>
      <Heading3>{t("dashboard.calendar.registrations.title", { title: event.title })}</Heading3>
      <Summary>
        <Paragraph>
          {t("dashboard.calendar.registrations.summary", {
            count: registrations.length,
            people: data?.totalPeople ?? 0,
          })}
        </Paragraph>
        <CsvExportButton
          onClick={() =>
            exportCsv({
              apiPath: `${apiPathEvent}/${event.id}/registrations/export`,
              filename: `registrations-event-${event.id}.csv`,
            })
          }
          disabled={isExporting}
        />
      </Summary>
      {isLoading ? (
        <Paragraph>{t("dashboard.home.content.loading")}</Paragraph>
      ) : registrations.length === 0 ? (
        <Paragraph>{t("dashboard.calendar.registrations.empty")}</Paragraph>
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableHeaderCell>{t("eventRegistration.fields.fullName")}</TableHeaderCell>
              <TableHeaderCell>{t("eventRegistration.fields.email")}</TableHeaderCell>
              <TableHeaderCell $width="72px">{t("dashboard.calendar.registrations.people")}</TableHeaderCell>
              {signUpQuestion && <TableHeaderCell>{signUpQuestion}</TableHeaderCell>}
              <TableHeaderCell>{t("dashboard.calendar.registrations.volunteer")}</TableHeaderCell>
              <TableHeaderCell $width="96px">{t("dashboard.calendar.registrations.attended")}</TableHeaderCell>
              <TableHeaderCell $width="56px" />
            </TableHeader>
            <TableBody>
              {registrations.map((registration, index) => (
                <TableRow key={registration.id} $isLast={index === registrations.length - 1}>
                  <TableCell>
                    <WrappedText title={registration.message ?? undefined}>{registration.fullName}</WrappedText>
                  </TableCell>
                  <TableCell>
                    <WrappedText>{registration.email}</WrappedText>
                  </TableCell>
                  <TableCell $width="72px">{registration.numberOfPeople}</TableCell>
                  {signUpQuestion && (
                    <TableCell>
                      <WrappedText>{registration.signUpAnswer}</WrappedText>
                    </TableCell>
                  )}
                  <TableCell>{volunteerCell(registration)}</TableCell>
                  <TableCell $width="96px">
                    <Checkbox
                      width="20px"
                      height="20px"
                      checked={registration.attended}
                      onChange={(attended) =>
                        !isSavingAttended && setAttended({ registrationId: registration.id, attended })
                      }
                    />
                  </TableCell>
                  <ActionCell>
                    <ActionButtonWithTooltip
                      tooltipText={t("dashboard.calendar.registrations.delete")}
                      ariaLabel={t("dashboard.calendar.registrations.deleteAria", { name: registration.fullName })}
                      onClick={() => setToDelete(registration)}
                    >
                      <TrashIcon size={20} />
                    </ActionButtonWithTooltip>
                  </ActionCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {toDelete && (
        <ConfirmationDialog
          title={t("dashboard.calendar.registrations.deleteTitle")}
          message={t("dashboard.calendar.registrations.deleteMessage", { name: toDelete.fullName })}
          confirmText={t("dashboard.calendar.registrations.delete")}
          onCancel={() => setToDelete(null)}
          onConfirm={() => deleteRegistration(toDelete.id, { onSettled: () => setToDelete(null) })}
          cancelDisabled={isDeleting}
          confirmDisabled={isDeleting}
        />
      )}
    </Modal>
  );
}
