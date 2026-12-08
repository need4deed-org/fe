import { apiPathComment, apiPathUserContact, cacheTTL, REQUEST_SUGGEST_COMMENT_MARKER } from "@/config/constants";
import { useGetQuery, useMutationQuery } from "@/hooks";
import { ApiUserPublic } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

type CreateCommentData = {
  text: string;
  entityType: string;
  entityId: number;
  taggedPersonIds: number[];
};

export const useRequestVolunteerSuggestion = (volunteerId: number, enabled: boolean) => {
  const { t } = useTranslation();
  const { data: contact, isLoading: isContactLoading } = useGetQuery<ApiUserPublic>({
    queryKey: ["users", "contact"],
    apiPath: apiPathUserContact,
    staleTime: cacheTTL,
    enabled,
    toastOnError: false,
    localeIndependent: true,
  });
  const contactPersonId = contact?.personId;

  const { mutate, isPending } = useMutationQuery<CreateCommentData, unknown>({
    apiPath: apiPathComment,
    method: "post",
    successMessage: "dashboard.volunteerProfile.requestSuggest.success",
    queryKeyToInvalidate: ["volunteer", String(volunteerId)],
  });

  const requestSuggestion = (opportunityTitle: string) => {
    if (!contact || !contactPersonId) {
      toast.error(t("dashboard.volunteerProfile.requestSuggest.contactMissing"));
      return;
    }
    mutate({
      text: `<@${contact.id}> ${REQUEST_SUGGEST_COMMENT_MARKER} ${t(
        "dashboard.volunteerProfile.requestSuggest.commentText",
        { opportunity: opportunityTitle },
      )}`,
      entityType: "volunteer",
      entityId: volunteerId,
      taggedPersonIds: [contactPersonId],
    });
  };

  return {
    requestSuggestion,
    isPending,
    isContactLoading,
  };
};
