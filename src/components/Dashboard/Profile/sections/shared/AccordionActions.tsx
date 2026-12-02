import { OpportunityVolunteerStatusType } from "need4deed-sdk";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/core/buttons";

import { Actions, MatchActions } from "./accordionStyles";
import { EmailNoteField } from "./EmailNoteField";
import { EmailNoteControl, MatchHandler } from "./types";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

type AccordionActionsProps = {
  onNotAMatch: () => void;
  onMatch?: () => void;
  matchDisabled?: boolean;
  onMarkAsActive?: () => void;
  onMarkAsPast?: () => void;
};

export const AccordionActions = ({
  onNotAMatch,
  onMatch,
  matchDisabled,
  onMarkAsActive,
  onMarkAsPast,
}: AccordionActionsProps) => {
  const { t } = useTranslation();
  return (
    <Actions>
      <ConfirmActionButton
        text={t("dashboard.volunteerProfile.opportunitiesSec.notAMatch")}
        confirmTitle={t("dashboard.volunteerProfile.opportunitiesSec.unmatchDialogTitle")}
        confirmMessage={t("dashboard.volunteerProfile.opportunitiesSec.unmatchDialogDescription")}
        onConfirm={onNotAMatch}
      />
      {onMatch && (
        <Button
          inline
          onClick={onMatch}
          disabled={matchDisabled}
          label={t("dashboard.volunteerProfile.opportunitiesSec.match")}
        />
      )}
      {onMarkAsActive && (
        <Button inline onClick={onMarkAsActive} label={t("dashboard.volunteerProfile.opportunitiesSec.markAsActive")} />
      )}
      {onMarkAsPast && (
        <Button inline onClick={onMarkAsPast} label={t("dashboard.volunteerProfile.opportunitiesSec.markAsPast")} />
      )}
    </Actions>
  );
};

type ConfirmActionButtonProps = {
  text: string;
  confirmTitle: string;
  confirmMessage: string;
  onConfirm: () => void;
};

const ConfirmActionButton = ({ text, confirmTitle, confirmMessage, onConfirm }: ConfirmActionButtonProps) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  return (
    <>
      {showConfirmDialog && (
        <ConfirmationDialog
          title={confirmTitle}
          message={confirmMessage}
          onCancel={() => setShowConfirmDialog(false)}
          onConfirm={() => {
            onConfirm();
            setShowConfirmDialog(false);
          }}
        />
      )}
      <Button inline onClick={() => setShowConfirmDialog(true)} label={text} />
    </>
  );
};

export const WithdrawSuggestionAction = ({ onWithdraw }: { onWithdraw: () => void }) => {
  const { t } = useTranslation();
  return (
    <Actions>
      <ConfirmActionButton
        text={t("dashboard.volunteerProfile.opportunitiesSec.withdraw")}
        confirmTitle={t("dashboard.volunteerProfile.opportunitiesSec.withdrawDialogTitle")}
        confirmMessage={t("dashboard.volunteerProfile.opportunitiesSec.withdrawDialogDescription")}
        onConfirm={onWithdraw}
      />
    </Actions>
  );
};

type StatusAccordionActionsProps = {
  currentStatus: OpportunityVolunteerStatusType;
  onMatch: MatchHandler;
  emailNote: EmailNoteControl;
  onNotAMatch: () => void;
  onMarkAsActive: () => void;
  onMarkAsPast: () => void;
};

type MatchWithEmailNoteProps = { onMatch: MatchHandler; emailNote: EmailNoteControl; onNotAMatch: () => void };

const MatchWithEmailNote = ({ onMatch, emailNote, onNotAMatch }: MatchWithEmailNoteProps) => {
  const [isMatching, setIsMatching] = useState(false);

  const handleMatch = () => {
    setIsMatching(true);
    Promise.resolve(onMatch())
      .catch(() => undefined)
      .finally(() => setIsMatching(false));
  };

  return (
    <MatchActions>
      <EmailNoteField value={emailNote.value} onChange={emailNote.onChange} disabled={isMatching} />
      <AccordionActions onNotAMatch={onNotAMatch} onMatch={handleMatch} matchDisabled={isMatching} />
    </MatchActions>
  );
};

export const StatusAccordionActions = ({
  currentStatus,
  onMatch,
  emailNote,
  onNotAMatch,
  onMarkAsActive,
  onMarkAsPast,
}: StatusAccordionActionsProps) => {
  const { isAuthorized } = useAuth();
  if (currentStatus === OpportunityVolunteerStatusType.PENDING) {
    return isAuthorized ? (
      <MatchWithEmailNote onMatch={onMatch} emailNote={emailNote} onNotAMatch={onNotAMatch} />
    ) : (
      <AccordionActions onNotAMatch={onNotAMatch} />
    );
  }
  if (currentStatus === OpportunityVolunteerStatusType.MATCHED) {
    return <AccordionActions onNotAMatch={onNotAMatch} onMarkAsActive={onMarkAsActive} />;
  }
  if (currentStatus === OpportunityVolunteerStatusType.ACTIVE) {
    return <AccordionActions onNotAMatch={onNotAMatch} onMarkAsPast={onMarkAsPast} />;
  }
  return null;
};
