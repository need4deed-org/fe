import { Heading4 } from "@/components/styled/text";
import { BellIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import TaggedNotification from "./TaggedNotification";
import { processEntity } from "../helpers";
import { useGetTaggedComments } from "@/hooks/useGetTaggedComments";
import { DashboardEntityType } from "@/hooks/useGetEntityTitle";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { EarlierActivity, EarlierActivityRows, TagContainer, UnreadBell } from "../styles";
import { splitByWeek } from "./split-by-week";
import { ApiComment } from "need4deed-sdk";
import { REQUEST_SUGGEST_COMMENT_MARKER } from "@/config/constants";

const getRequestText = (comment: ApiComment) => {
  const text = comment.content?.replace(/^<@\d+>\s*/, "");
  return text?.startsWith(REQUEST_SUGGEST_COMMENT_MARKER) ? text.trim() : undefined;
};

export function NewestTaggedComments() {
  const { t, i18n } = useTranslation();

  const user = useCurrentUser();
  const personId = (user as typeof user & { personId?: number })?.personId ?? -1;

  const { tagComments, isLoading, isError, error } = useGetTaggedComments(personId);

  const mostRecentComments = (tagComments ?? [])
    .filter((comment) => comment.entityId && comment.entityType && comment.entityType in processEntity)
    .toReversed();
  const { thisWeek, earlier } = splitByWeek(mostRecentComments, (comment) => comment.timestamp);

  const handleIsRead = (comment: ApiComment) => {
    if (personId <= 0) return false;
    const taggedComment = comment.taggedPersons.find((tag) => tag.id === personId);
    if (!taggedComment) return false;
    return taggedComment?.readAt !== null;
  };

  if (isLoading) {
    return <Heading4>{t("dashboard.home.content.loading")}</Heading4>;
  }

  if (isError) {
    return <Heading4>{error?.message}</Heading4>;
  }
  const renderComment = (comment: ApiComment) => {
    const entityType = comment.entityType as DashboardEntityType;
    return (
      <TaggedNotification
        key={comment.id}
        entityType={entityType}
        entityId={comment.entityId!}
        authorName={comment.authorName}
        apiPath={processEntity[entityType].path}
        link={`/${i18n.language}${processEntity[entityType].linkUrl}/${comment.entityId}`}
        personId={personId}
        commentId={comment.id}
        isRead={handleIsRead(comment)}
        requestText={getRequestText(comment)}
        timestamp={comment.timestamp}
      />
    );
  };

  if (mostRecentComments.length === 0) {
    return <Heading4>{t("dashboard.home.content.noTaggedComments")}</Heading4>;
  }

  return (
    <TagContainer>
      {thisWeek.length === 0 && <Heading4>{t("dashboard.home.content.noTaggedCommentsThisWeek")}</Heading4>}
      {thisWeek.map(renderComment)}
      {earlier.length > 0 && (
        <EarlierActivity>
          <summary>
            {t("dashboard.home.content.earlierActivity", { count: earlier.length })}
            {earlier.some((comment) => !handleIsRead(comment)) && (
              <UnreadBell role="img" aria-label={t("dashboard.home.content.unreadTags")}>
                <BellIcon size={14} weight="fill" aria-hidden />
              </UnreadBell>
            )}
          </summary>
          <EarlierActivityRows>{earlier.map(renderComment)}</EarlierActivityRows>
        </EarlierActivity>
      )}
    </TagContainer>
  );
}
