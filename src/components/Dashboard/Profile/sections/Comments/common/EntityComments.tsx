"use client";

import { FlexColumn } from "@/components/styled/FlexColumn";
import { EntityType } from "@/components/Dashboard/Profile/types/types";
import { useCreateComment } from "@/hooks/useCreateComment";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDeleteComment } from "@/hooks/useDeleteComment";
import { useUpdateComment } from "@/hooks/useUpdateComment";
import { canModifyComment } from "@/utils/ngo-volunteer-access";
import { Id, TimedText } from "need4deed-sdk";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Comment } from "./Comment";
import { DeleteCommentDialog } from "./DeleteCommentDialog";
import { useCommentDelete } from "./hooks/useCommentDelete";
import { useCommentEdit } from "./hooks/useCommentEdit";
import { useCommentMenu } from "./hooks/useCommentMenu";
import { FormButtonRow } from "../../shared/styles";
import { AddCommentButton, Container, NewCommentSection, TagOverlay, TextArea } from "./styles";
import { useCommentTag } from "./hooks/useCommentTag";
import Autocomplete from "./Autocomplete";

const COMMENTS_ANCHOR_ID = "coordinator-comments";
const PIN_DURATION_MS = 3000;

type Props = {
  entityId: Id;
  entityType: EntityType;
  comments: TimedText[];
  testId: string;
  enableTagging?: boolean;
};

export function EntityComments({ entityId, entityType, comments, testId, enableTagging = true }: Props) {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  const { mutate: createComment, isPending: isCreating } = useCreateComment(entityId, entityType);
  const [newCommentText, setNewCommentText] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const composerButton = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTo = useSearchParams().get("scrollTo");

  useEffect(() => {
    const container = containerRef.current;
    if (scrollTo !== COMMENTS_ANCHOR_ID || !container) return;

    container.scrollIntoView({ behavior: "smooth", block: "start" });

    const pinToComments = () => container.scrollIntoView({ behavior: "instant", block: "start" });
    const resizeObserver = new ResizeObserver(pinToComments);
    resizeObserver.observe(document.body);

    const userInputEvents = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    const stopPinning = () => {
      resizeObserver.disconnect();
      clearTimeout(timerId);
      userInputEvents.forEach((event) => window.removeEventListener(event, stopPinning));
    };
    const timerId = setTimeout(stopPinning, PIN_DURATION_MS);
    userInputEvents.forEach((event) => window.addEventListener(event, stopPinning, { passive: true }));

    return stopPinning;
  }, [scrollTo]);

  useEffect(() => {
    if (composerOpen) textAreaRef.current?.focus();
  }, [composerOpen]);

  const closeComposer = () => {
    setComposerOpen(false);
    setShowAutocomplete(false);
    requestAnimationFrame(() => composerButton.current?.querySelector("button")?.focus());
  };

  const edit = useCommentEdit();
  const deleteState = useCommentDelete();
  const menu = useCommentMenu();
  const {
    renderHighlightedText,
    showAutocomplete,
    handleTagAdd,
    tags,
    setShowAutocomplete,
    activeRowIndex,
    setFilteredListLength,
    setOnSelectTrigger,
    handleKeyDown,
    initTags,
    users,
  } = useCommentTag(newCommentText, setNewCommentText, textAreaRef, undefined, enableTagging);

  const { mutate: updateComment, isPending: isUpdating } = useUpdateComment(
    entityId,
    edit.editingCommentId ?? 0,
    entityType,
  );

  const { mutate: deleteComment } = useDeleteComment(entityId, deleteState.deleteCommentId ?? 0, entityType);

  const sortedComments = comments.slice().sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;

    let formattedText = newCommentText;
    const taggedPersonIds: number[] = [];

    tags.forEach((tag) => {
      formattedText = formattedText.replace(`@${tag.name}`, `<@${tag.id}>`);
      if (formattedText.includes(`<@${tag.id}>`) && !taggedPersonIds.includes(tag.personId)) {
        taggedPersonIds.push(tag.personId);
      }
    });

    createComment(
      {
        text: formattedText.trim(),
        entityType,
        entityId,
        taggedPersonIds,
      },
      {
        onSuccess: () => {
          setNewCommentText("");
          closeComposer();
        },
      },
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showAutocomplete) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  const handleScroll = () => {
    if (!textAreaRef?.current || !overlayRef?.current) return;
    overlayRef.current.style.transform = `translateY(-${textAreaRef.current.scrollTop}px)`;
  };

  const handleSaveEdit = async () => {
    if (!edit.editText.trim() || !edit.editingCommentId) return;

    const currentTags = initTags(edit.editText);
    const taggedPersonIds: number[] = [];

    let formattedText = edit.editText;
    currentTags?.forEach((tag) => {
      formattedText = formattedText.replace(`@${tag.name}`, `<@${tag.id}>`);
      if (formattedText.includes(`<@${tag.id}>`) && !taggedPersonIds.includes(tag.personId)) {
        taggedPersonIds.push(tag.personId);
      }
    });

    updateComment(
      { text: formattedText.trim(), taggedPersonIds },

      {
        onSuccess: () => {
          edit.cancelEdit();
        },
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteState.deleteCommentId) return;

    deleteComment(undefined, {
      onSuccess: () => deleteState.closeDeleteDialog(),
    });
  };

  const handleEditClick = (commentId: number, currentText: string) => {
    edit.startEdit(commentId, currentText);
    menu.closeMenu();
  };

  const handleDeleteClick = (commentId: number, authorName: string) => {
    deleteState.openDeleteDialog(commentId, authorName);
    menu.closeMenu();
  };
  return (
    <Container data-testid={testId} id={COMMENTS_ANCHOR_ID} ref={containerRef}>
      {sortedComments.map((comment) => {
        const canModify = canModifyComment(comment, currentUser);
        return (
          <Comment
            key={comment.id}
            comment={comment}
            enableTagging={enableTagging}
            edit={{
              isActive: edit.editingCommentId === comment.id,
              text: edit.editText,
              canSave: edit.canSave,
              isUpdating,
              onTextChange: edit.updateEditText,
              onKeyPress: (e) => edit.handleKeyPress(e, handleSaveEdit),
              onSave: handleSaveEdit,
              onCancel: edit.cancelEdit,
            }}
            menu={
              canModify
                ? {
                    isOpen: menu.openMenuCommentId === comment.id,
                    anchorElement: menu.menuButtonRefs.current[comment.id] ?? null,
                    buttonRef: (el) => {
                      menu.menuButtonRefs.current[comment.id] = el;
                    },
                    onToggle: (e) => {
                      e.stopPropagation();
                      menu.toggleMenu(comment.id);
                    },
                    onClose: menu.closeMenu,
                    onEdit: () => handleEditClick(comment.id, comment.content),
                    onDelete: () => handleDeleteClick(comment.id, comment.authorName),
                  }
                : undefined
            }
          />
        );
      })}
      <div ref={composerButton} hidden={composerOpen}>
        <AddCommentButton onClick={() => setComposerOpen(true)} aria-expanded={false}>
          {t("dashboard.commentsSection.addComment")}
        </AddCommentButton>
      </div>
      {composerOpen && (
        <FlexColumn $gap="var(--spacing-24)">
          <NewCommentSection>
            {showAutocomplete && (
              <Autocomplete
                handleTagAdd={handleTagAdd}
                newCommentText={newCommentText}
                textAreaRef={textAreaRef}
                activeRowIndex={activeRowIndex}
                setFilteredListLength={setFilteredListLength}
                setOnSelectTrigger={setOnSelectTrigger}
                users={users}
              />
            )}
            <TagOverlay ref={overlayRef}>{renderHighlightedText()}</TagOverlay>
            <TextArea
              ref={textAreaRef}
              placeholder={t("dashboard.commentsSection.placeholder")}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              onKeyPress={handleKeyPress}
              onKeyDown={handleKeyDown}
              data-testid="comment-textarea"
              onScroll={handleScroll}
              onClick={() => setShowAutocomplete(false)}
            />
          </NewCommentSection>
          <FormButtonRow style={{ flexWrap: "wrap" }}>
            <AddCommentButton
              onClick={handleAddComment}
              disabled={!newCommentText.trim() || isCreating}
              data-testid="add-comment-button"
            >
              {t("dashboard.commentsSection.addComment")}
            </AddCommentButton>
            <AddCommentButton onClick={closeComposer} disabled={isCreating}>
              {t("dashboard.commentsSection.cancelEdit")}
            </AddCommentButton>
          </FormButtonRow>
        </FlexColumn>
      )}
      <DeleteCommentDialog
        isOpen={deleteState.deleteDialogOpen}
        authorName={deleteState.deleteAuthorName}
        onCancel={deleteState.closeDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </Container>
  );
}
