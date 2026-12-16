"use client";

import { ActionButton } from "@/components/core/common/Table";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useOpportunityFeedback } from "@/hooks/useOpportunityFeedback";
import { PencilSimple } from "@phosphor-icons/react";
import { ApiOpportunityFeedbackGet } from "need4deed-sdk";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AddCommentButton,
  AuthorName,
  CommentContent,
  CommentEditButtons,
  CommentItem,
  CommentText,
  Container,
  EditCancelButton,
  EditSaveButton,
  NewCommentSection,
  TextArea,
  Timestamp,
  TopInfo,
} from "../Comments/common/styles";
import { SectionEmptyState } from "../shared/styles";
import { formatDate } from "../shared/utils/formatDate";
import { feedbackRoleLabelKey, isEdited, OPPORTUNITY_FEEDBACK_MAX_LENGTH } from "./helpers";

type Props = {
  opportunityId: number;
  canWrite: boolean;
};

export function OpportunityFeedback({ opportunityId, canWrite }: Props) {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  const { feedback, addFeedback, isAdding, editFeedback, isEditing } = useOpportunityFeedback(opportunityId, true);
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<number>();
  const [editText, setEditText] = useState("");

  const handleAdd = () => {
    const text = newText.trim();
    if (!text) return;
    addFeedback({ text }, { onSuccess: () => setNewText("") });
  };

  const startEdit = (entry: ApiOpportunityFeedbackGet) => {
    setEditingId(entry.id);
    setEditText(entry.text);
  };

  const handleSave = () => {
    const text = editText.trim();
    if (!editingId || !text) return;
    editFeedback({ id: editingId, data: { text } }, { onSuccess: () => setEditingId(undefined) });
  };

  return (
    <Container data-testid="opportunity-feedback-container">
      {canWrite && (
        <>
          <NewCommentSection>
            <TextArea
              $hasOverlay={false}
              value={newText}
              maxLength={OPPORTUNITY_FEEDBACK_MAX_LENGTH}
              placeholder={t("dashboard.opportunityFeedback.placeholder")}
              aria-label={t("dashboard.opportunityFeedback.placeholder")}
              onChange={(e) => setNewText(e.target.value)}
              data-testid="opportunity-feedback-textarea"
            />
          </NewCommentSection>
          <AddCommentButton onClick={handleAdd} disabled={!newText.trim() || isAdding}>
            {t("dashboard.opportunityFeedback.add")}
          </AddCommentButton>
        </>
      )}

      {feedback.length === 0 ? (
        <SectionEmptyState>{t("dashboard.opportunityFeedback.empty")}</SectionEmptyState>
      ) : (
        feedback.map((entry) => {
          const isOwn = entry.authorUserId === currentUser?.id;
          const isEditingEntry = editingId === entry.id;
          return (
            <CommentItem key={entry.id} data-testid={`opportunity-feedback-${entry.id}`}>
              <CommentContent>
                <TopInfo>
                  <AuthorName>
                    {entry.authorName} · {t(feedbackRoleLabelKey(entry.authorRole))}
                  </AuthorName>
                  <Timestamp>
                    {formatDate(entry.createdAt)}
                    {isEdited(entry) && ` · ${t("dashboard.opportunityFeedback.edited")}`}
                  </Timestamp>
                </TopInfo>
                {isEditingEntry ? (
                  <>
                    <NewCommentSection>
                      <TextArea
                        $hasOverlay={false}
                        value={editText}
                        maxLength={OPPORTUNITY_FEEDBACK_MAX_LENGTH}
                        aria-label={t("dashboard.opportunityFeedback.edit")}
                        onChange={(e) => setEditText(e.target.value)}
                      />
                    </NewCommentSection>
                    <CommentEditButtons>
                      <EditCancelButton onClick={() => setEditingId(undefined)}>
                        {t("dashboard.opportunityFeedback.cancel")}
                      </EditCancelButton>
                      <EditSaveButton onClick={handleSave} disabled={!editText.trim() || isEditing}>
                        {t("dashboard.opportunityFeedback.save")}
                      </EditSaveButton>
                    </CommentEditButtons>
                  </>
                ) : (
                  <CommentText>{entry.text}</CommentText>
                )}
              </CommentContent>
              {canWrite && isOwn && editingId === undefined && (
                <ActionButton
                  onClick={() => startEdit(entry)}
                  aria-label={t("dashboard.opportunityFeedback.edit")}
                  data-testid={`opportunity-feedback-edit-${entry.id}`}
                >
                  <PencilSimple size={20} weight="regular" />
                </ActionButton>
              )}
            </CommentItem>
          );
        })
      )}
    </Container>
  );
}
