import { ROUTES } from "@/constants/routes";
import { SectionCardProps } from "@/components/Dashboard/Profile/common/SectionCard";
import { Appreciation, AppreciationRef } from "@/components/Dashboard/Profile/sections/Appreciation";
import { VolunteerEvents } from "@/components/Dashboard/Profile/sections/VolunteerEvents";
import { Comments } from "@/components/Dashboard/Profile/sections/Comments";
import {
  CommunicationTracker,
  CommunicationTrackerRef,
} from "@/components/Dashboard/Profile/sections/CommunicationTracker";
import { ContactDetails } from "@/components/Dashboard/Profile/sections/ContactDetails";
import { ProfileHeader } from "@/components/Dashboard/Profile/sections/ProfileHeader";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { SelectableOption } from "@/components/Dashboard/Profile/sections/shared/SelectableOption";
import { ngoLinkStatuses } from "@/utils/ngo-link-statuses";
import {
  activeAgentIdsOf,
  formatVolunteerDisplayName,
  resolveVolunteerProfileAccess,
} from "@/utils/ngo-volunteer-access";
import { DangerZoneButtonRow } from "@/components/Dashboard/Profile/sections/shared/DangerZoneButtonRow";
import { EditableSectionRef } from "@/components/Dashboard/Profile/sections/shared/types";
import { RequestSuggestMenu } from "@/components/Dashboard/Profile/sections/VolunteerOpportunities/RequestSuggestMenu";
import { SuggestDialog } from "@/components/Dashboard/Profile/sections/VolunteerOpportunities/SuggestDialog";
import VolunteerOpportunities from "@/components/Dashboard/Profile/sections/VolunteerOpportunities/VolunteerOpportunities";
import { RecommendedOpportunities } from "@/components/Dashboard/Profile/sections/RecommendedMatches";
import { VolunteerProfile, VolunteerProfileRef } from "@/components/Dashboard/Profile/sections/VolunteerProfile";
import { VolunteerProfileDocument } from "@/components/Dashboard/Profile/sections/VolunteerProfileDocument";
import { IconName } from "@/components/Dashboard/Profile/types";
import { useDeleteVolunteer } from "@/hooks/useDeleteVolunteer";
import { apiPathVolunteer, cacheTTL } from "@/config/constants";
import { useGetCurrentAgent } from "@/hooks/useGetCurrentAgent";
import { useGetMultiOpportunityLinked } from "@/hooks/useGetMultiOpportunityLinked";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useGetOpportunity } from "@/hooks/useGetOpportunity";
import { useCurrentUserQuery } from "@/hooks/useCurrentUser";
import { useRequestOwnerSuggestion } from "@/hooks/useRequestOwnerSuggestion";
import { useRequestVolunteerSuggestion } from "@/hooks/useRequestVolunteerSuggestion";
import { useSuggestVolunteerOpportunity } from "@/hooks/useSuggestVolunteerOpportunity";
import {
  ApiOpportunityGetList,
  ApiOpportunityVolunteerGet,
  ApiVolunteerGet,
  OpportunityVolunteerStatusType,
  UserRole,
} from "need4deed-sdk";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "./useAuth";
import { VolunteerActivityLog } from "@/components/Dashboard/Profile/sections/VolunteerActivityLog";
import { LeadFrom } from "@/components/Dashboard/Profile/sections/LeadFrom/LeadFrom";
import {
  appreciableOpportunities,
  canNgoAppreciate,
} from "@/components/Dashboard/Profile/sections/Appreciation/utils/ngo-appreciation";
import styled from "styled-components";
import { useQueryClient } from "@tanstack/react-query";

export const useVolunteerProfileSections = (volunteer: ApiVolunteerGet | undefined) => {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthorized, isOwnProfile } = useAuth({ personId: volunteer?.person.id });
  const { data: currentUser, isLoading: isCurrentUserLoading } = useCurrentUserQuery();
  const isAgent = currentUser?.role === UserRole.AGENT;
  const { agentIds, currentAgents, isLoading: isAgentLoading } = useGetCurrentAgent();
  const activeAgentIds = useMemo(() => activeAgentIdsOf(agentIds, currentAgents), [agentIds, currentAgents]);
  const requestMode: "own" | "other" | "platform" | undefined =
    !isAgent || isAgentLoading || !volunteer
      ? undefined
      : !volunteer.ownerAgentId
        ? "platform"
        : agentIds.includes(volunteer.ownerAgentId)
          ? "own"
          : "other";
  const ownsVolunteer = requestMode === "own";
  const ownsActiveVolunteer =
    isAgent && !isAgentLoading && Boolean(volunteer?.ownerAgentId && activeAgentIds.includes(volunteer.ownerAgentId));
  const {
    allLinkedOpportunities,
    opportunityAgentIds,
    isLoading: isOwnOpportunitiesLoading,
  } = useGetMultiOpportunityLinked(isAgent ? agentIds : []);
  const ownOpportunityIds = useMemo(
    () => (allLinkedOpportunities as ApiOpportunityGetList[]).map(({ id }) => Number(id)),
    [allLinkedOpportunities],
  );
  const activeOwnOpportunityIds = useMemo(
    () =>
      ownOpportunityIds.filter((id) => {
        const oppAgentId = opportunityAgentIds.get(id);
        return oppAgentId !== undefined && activeAgentIds.includes(oppAgentId);
      }),
    [ownOpportunityIds, opportunityAgentIds, activeAgentIds],
  );
  const isListRestricted = !currentUser || isAgent;
  const isListableLoading = isCurrentUserLoading || (isAgent && (isAgentLoading || isOwnOpportunitiesLoading));
  const { data: volunteerMatches = [], isLoading: isMatchesLoading } = useGetQuery<ApiOpportunityVolunteerGet[]>({
    queryKey: ["volunteer-opportunities", String(volunteer?.id)],
    apiPath: `${apiPathVolunteer}/${volunteer?.id}/opportunity-linked`,
    staleTime: cacheTTL,
    enabled: isAgent && Boolean(volunteer),
  });
  const linkedOpportunityIds = volunteerMatches.map(({ opportunityId }) => Number(opportunityId));
  const appreciationOpportunities = useMemo(
    () => (isAgent ? appreciableOpportunities(volunteerMatches, activeOwnOpportunityIds) : []),
    [isAgent, volunteerMatches, activeOwnOpportunityIds],
  );
  const isAgentAccessLoading =
    isCurrentUserLoading || (isAgent && (isAgentLoading || isOwnOpportunitiesLoading || isMatchesLoading));
  const { canSeeFullProfile, canEditProfile, canManageVolunteer, canViewDocumentFiles } = resolveVolunteerProfileAccess(
    {
      isAuthorized,
      isOwnProfile,
      isAgent,
      isAgentAccessLoading,
      ownsVolunteer: ownsActiveVolunteer,
      isMatchedToOwnOpportunity: appreciationOpportunities.length > 0,
    },
  );
  const canAddAppreciation =
    isAuthorized ||
    (isAgent && !isAgentAccessLoading && canNgoAppreciate(ownsActiveVolunteer, appreciationOpportunities));
  const canSeeAppreciation = isAuthorized || isOwnProfile || canAddAppreciation;
  const [pendingSuggestion, setPendingSuggestion] = useState<Pick<ApiOpportunityGetList, "id" | "title">>();
  const [linkStatus, setLinkStatus] = useState(OpportunityVolunteerStatusType.PENDING);

  const contactDetailsRef = useRef<EditableSectionRef>(null);
  const volunteerProfileRef = useRef<VolunteerProfileRef>(null);
  const communicationTrackerRef = useRef<CommunicationTrackerRef>(null);
  const appreciationRef = useRef<AppreciationRef>(null);

  const [isContactEditing, setIsContactEditing] = useState(false);
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [isSuggestDialogOpen, setIsSuggestDialogOpen] = useState(false);
  const [isRequestMenuOpen, setIsRequestMenuOpen] = useState(false);

  const handleContactEditingChange = useCallback((editing: boolean) => setIsContactEditing(editing), []);
  const handleProfileEditingChange = useCallback((editing: boolean) => setIsProfileEditing(editing), []);

  const opportunityId = searchParams.get("opportunity") ?? undefined;
  const opportunity = useGetOpportunity(opportunityId);

  const { mutate: suggestMutate, isPending: isSuggesting } = useSuggestVolunteerOpportunity(() => {
    setIsSuggestDialogOpen(false);
    if (opportunityId) router.push(ROUTES.opportunityDetail(i18n.language, parseInt(opportunityId)));
  }, ["opportunity-volunteers", String(opportunityId)]);

  const { mutate: ngoSuggest, isPending: isNgoSuggesting } = useSuggestVolunteerOpportunity(undefined, [
    "volunteer-opportunities",
    String(volunteer?.id),
  ]);
  const { mutate: ngoLink, isPending: isNgoLinking } = useSuggestVolunteerOpportunity(
    () => queryClient.invalidateQueries({ queryKey: ["agent-opportunities"] }),
    ["volunteer-opportunities", String(volunteer?.id)],
    "dashboard.volunteerProfile.suggestDialog.linkSuccess",
  );

  const {
    requestSuggestion,
    isPending: isRequestPending,
    isContactLoading,
  } = useRequestVolunteerSuggestion(volunteer?.id ?? 0, requestMode === "platform");
  const { mutate: requestOwnerSuggestion, isPending: isOwnerRequestPending } = useRequestOwnerSuggestion(
    volunteer?.id ?? 0,
  );

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutate: deleteMutate, isPending: isDeleting } = useDeleteVolunteer(volunteer?.id ?? 0, () => {
    router.replace(ROUTES.volunteers(i18n.language));
  });

  if (!volunteer) return null;

  const volunteerFullName = formatVolunteerDisplayName(volunteer.person, canSeeFullProfile);

  const handleRequestSelect = (opportunity: Pick<ApiOpportunityGetList, "id" | "title">) => {
    if (ownsVolunteer) {
      setLinkStatus(OpportunityVolunteerStatusType.PENDING);
      setPendingSuggestion(opportunity);
      return;
    }
    if (requestMode === "other") {
      requestOwnerSuggestion({ opportunityId: Number(opportunity.id) });
      return;
    }
    requestSuggestion(opportunity.title);
  };

  const pendingLinkStatuses = pendingSuggestion
    ? ngoLinkStatuses(opportunityAgentIds.get(Number(pendingSuggestion.id)), volunteer.ownerAgentId)
    : [];
  const canLinkDirectly = pendingLinkStatuses.length > 1;

  const handleNgoSuggestConfirm = () => {
    if (!pendingSuggestion) return;
    const status = canLinkDirectly ? linkStatus : OpportunityVolunteerStatusType.PENDING;
    const link = status === OpportunityVolunteerStatusType.PENDING ? ngoSuggest : ngoLink;
    link({ opportunityId: Number(pendingSuggestion.id), volunteerId: volunteer.id, status });
    setPendingSuggestion(undefined);
  };

  const handleSuggestConfirm = (emailNote: string) => {
    if (!opportunityId) return;
    suggestMutate({
      opportunityId: Number(opportunityId),
      volunteerId: volunteer.id,
      status: OpportunityVolunteerStatusType.PENDING,
      emailNote,
    });
  };

  const sections: SectionCardProps[] = [
    ...(canSeeFullProfile
      ? [
          {
            iconName: IconName.ChatsCircle,
            title: t("dashboard.volunteerProfile.contactDetailsTitle"),
            ...(!isContactEditing &&
              canEditProfile && {
                headerButtonName: t("dashboard.volunteerProfile.editButtonName"),
                onHeaderButtonClick: () => contactDetailsRef.current?.handleEditClick(),
              }),
            subComponent: (
              <ContactDetails
                ref={contactDetailsRef}
                volunteer={volunteer}
                onEditingChange={handleContactEditingChange}
              />
            ),
          },
        ]
      : []),
    {
      iconName: IconName.UserCircle,
      title: t("dashboard.volunteerProfile.volunteerProfile"),
      ...(!isProfileEditing &&
        canEditProfile && {
          headerButtonName: t("dashboard.volunteerProfile.editButtonName"),
          onHeaderButtonClick: () => volunteerProfileRef.current?.handleEditClick(),
        }),
      subComponent: (
        <VolunteerProfile
          ref={volunteerProfileRef}
          volunteer={volunteer}
          onEditingChange={handleProfileEditingChange}
        />
      ),
    },
    {
      iconName: IconName.ShootingStar,
      title: t("dashboard.volunteerProfile.opportunities"),
      ...(isAuthorized && {
        headerButtonName: opportunityId
          ? t("dashboard.volunteerProfile.suggestButtonName")
          : t("dashboard.volunteerProfile.findOppButtonName"),
        onHeaderButtonClick: opportunityId
          ? () => setIsSuggestDialogOpen(true)
          : () => router.push(`${ROUTES.opportunities(i18n.language)}?volunteer=${volunteer.id}`),
      }),
      ...(isAgent && {
        headerButtonName: ownsVolunteer
          ? t("dashboard.volunteerProfile.suggestButtonName")
          : t("dashboard.volunteerProfile.requestSuggest.button"),
        headerButtonDisabled:
          !requestMode ||
          (requestMode === "own" && (isNgoSuggesting || isNgoLinking || isMatchesLoading)) ||
          (requestMode === "other" && isOwnerRequestPending) ||
          (requestMode === "platform" && (isContactLoading || isRequestPending)),
        onHeaderButtonClick: () => setIsRequestMenuOpen(true),
      }),
      subComponent: (
        <>
          {isAgent && (
            <RequestSuggestMenu
              isOpen={isRequestMenuOpen}
              volunteerId={volunteer.id}
              onClose={() => setIsRequestMenuOpen(false)}
              onSelect={handleRequestSelect}
              excludeOpportunityIds={ownsVolunteer ? linkedOpportunityIds : []}
              openOnly={requestMode === "own" || requestMode === "other"}
            />
          )}
          {pendingSuggestion && (
            <ConfirmationDialog
              title={t(
                canLinkDirectly
                  ? "dashboard.volunteerProfile.suggestDialog.ngoLinkTitle"
                  : "dashboard.volunteerProfile.suggestDialog.ngoSuggestTitle",
                { volunteer: volunteerFullName, opportunity: pendingSuggestion.title },
              )}
              message={t(
                canLinkDirectly
                  ? "dashboard.volunteerProfile.suggestDialog.ngoLinkDescription"
                  : "dashboard.volunteerProfile.suggestDialog.ngoSuggestDescription",
              )}
              confirmText={t(
                canLinkDirectly && linkStatus !== OpportunityVolunteerStatusType.PENDING
                  ? "dashboard.volunteerProfile.suggestDialog.linkConfirm"
                  : "dashboard.volunteerProfile.suggestDialog.confirm",
              )}
              cancelText={t("dashboard.volunteerProfile.suggestDialog.cancel")}
              onCancel={() => setPendingSuggestion(undefined)}
              onConfirm={handleNgoSuggestConfirm}
            >
              {canLinkDirectly && (
                <LinkStatusOptions data-testid="link-status-options">
                  {pendingLinkStatuses.map((status) => (
                    <SelectableOption
                      key={status}
                      isSelected={linkStatus === status}
                      label={t(`dashboard.volunteerProfile.suggestDialog.linkAs.${status}`)}
                      onClick={() => setLinkStatus(status)}
                      data-testid={`link-status-${status}`}
                    />
                  ))}
                </LinkStatusOptions>
              )}
            </ConfirmationDialog>
          )}
          <VolunteerOpportunities
            volunteerId={volunteer.id}
            withdrawableOpportunityIds={ownsVolunteer ? ownOpportunityIds : []}
            listableOpportunityIds={isListRestricted ? ownOpportunityIds : undefined}
            hoursEditableOpportunityIds={canSeeFullProfile && isAgent ? activeOwnOpportunityIds : undefined}
            isListableLoading={isListableLoading}
          />
          {isAuthorized && <RecommendedOpportunities volunteerId={volunteer.id} volunteerName={volunteerFullName} />}
          {isSuggestDialogOpen && (
            <SuggestDialog
              volunteerName={volunteerFullName}
              opportunityName={opportunity?.name}
              onCancel={() => setIsSuggestDialogOpen(false)}
              onConfirm={handleSuggestConfirm}
              isPending={isSuggesting}
            />
          )}
        </>
      ),
    },
  ];

  if (canSeeFullProfile) {
    sections.push({
      iconName: IconName.ChatsTeardrop,
      title: t("dashboard.communicationSection.title"),
      ...(canManageVolunteer && {
        headerButtonName: t("dashboard.communicationSection.addNew"),
        onHeaderButtonClick: () => communicationTrackerRef.current?.handleAddNew(),
      }),
      subComponent: (
        <CommunicationTracker
          ref={communicationTrackerRef}
          entityId={volunteer.id}
          entityType="volunteer"
          canEdit={canManageVolunteer}
        />
      ),
    });
  }

  if (canSeeAppreciation) {
    sections.push({
      iconName: IconName.Gift,
      title: t("dashboard.appreciationSection.title"),
      ...(canAddAppreciation && {
        headerButtonName: t("dashboard.appreciationSection.addNew"),
        onHeaderButtonClick: () => appreciationRef.current?.handleAddNew(),
      }),
      subComponent: (
        <Appreciation
          ref={appreciationRef}
          volunteer={volunteer}
          canEdit={canAddAppreciation}
          canEditEntry={isAuthorized ? undefined : (entry) => entry.userId === currentUser?.id}
          opportunityOptions={isAgent ? appreciationOpportunities : undefined}
          isOpportunityRequired={isAgent && !ownsActiveVolunteer}
        />
      ),
    });
  }

  if (isAuthorized) {
    sections.push({
      iconName: IconName.CalendarStar,
      title: t("dashboard.volunteerEvents.title"),
      subComponent: <VolunteerEvents volunteerId={volunteer.id} />,
    });
  }

  if (canSeeFullProfile) {
    sections.push(
      {
        iconName: IconName.ChartLine,
        title: t("dashboard.volunteerProfile.activityLog"),
        subComponent: <VolunteerActivityLog volunteer={volunteer} />,
      },
      {
        iconName: IconName.ClipboardText,
        title: t("dashboard.volunteerProfile.documents"),
        subComponent: (
          <VolunteerProfileDocument
            volunteer={volunteer}
            canViewFiles={canViewDocumentFiles}
            canManageDocuments={canManageVolunteer}
            canSendApplicationEmail={isAuthorized}
          />
        ),
      },
    );
  }

  if (canManageVolunteer) {
    const commentsTitle = isAuthorized
      ? t("dashboard.volunteerProfile.coordinatorComments")
      : t("dashboard.volunteerProfile.comments");
    sections.push({
      iconName: IconName.ChatCircleDots,
      title: `${commentsTitle} • ${volunteer.comments?.length ?? 0}`,
      subComponent: <Comments volunteer={volunteer} enableTagging={isAuthorized} />,
    });
  }

  if (isAuthorized) {
    sections.push(
      {
        iconName: IconName.Ear,
        title: t("dashboard.volunteerProfile.leadFrom"),
        subComponent: <LeadFrom volunteer={volunteer} />,
      },
      {
        iconName: IconName.Trash,
        title: t("dashboard.volunteerProfile.dangerZone.title"),
        subComponent: (
          <>
            <DangerZoneButtonRow
              deleteButtonText={t("dashboard.volunteerProfile.dangerZone.deleteButton")}
              onDeleteClick={() => setIsDeleteDialogOpen(true)}
              deleteDisabled={isDeleting}
            />
            {isDeleteDialogOpen && (
              <ConfirmationDialog
                title={t("dashboard.volunteerProfile.dangerZone.confirmTitle")}
                message={t("dashboard.volunteerProfile.dangerZone.confirmMessage", { name: volunteerFullName })}
                confirmText={t("dashboard.volunteerProfile.dangerZone.deleteButton")}
                onCancel={() => setIsDeleteDialogOpen(false)}
                onConfirm={() => deleteMutate(undefined)}
              />
            )}
          </>
        ),
      },
    );
  }

  return {
    sections,
    heading: t("dashboard.volunteerProfile.volunteersProfile"),
    header: (
      <ProfileHeader volunteer={volunteer} canSeeFullName={canSeeFullProfile} canEditStatus={canManageVolunteer} />
    ),
  };
};

const LinkStatusOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
`;
