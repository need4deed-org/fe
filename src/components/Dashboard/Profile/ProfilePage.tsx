import { ROUTES } from "@/constants/routes";
import { Select } from "@/components/core/common/select";
import { Heading2 } from "@/components/styled/text";
import { useProfileSections } from "@/hooks/useProfileSections";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { Button } from "@/components/core/button";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { SectionCard } from "./common/SectionCard";
import {
  BackButton,
  PageContainer,
  PageContentContainer,
  ProfileNavigatorContainer,
  ProfileNavigatorWrapper,
  ProfileSectionNavigation,
  ProfileSectionPanel,
} from "./styles";
import { ProfileEntityProps, ProfileNavigationDirection } from "./types";
import { useFadedNavigation } from "./useFadedNavigation";

const FADE_DURATION = 300;

const ProfilePage = (props: ProfileEntityProps) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { sections, heading, header } = useProfileSections(props);

  const { navigateWithFade, isFading } = useFadedNavigation(props.agent ? props.agent.id : 0);

  const navigation = props.profileNavigation;
  const scrollTo = useSearchParams().get("scrollTo");
  const [selectedGroup, setSelectedGroup] = useState<string>();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const groups = [
    { id: "overview", label: t("dashboard.profileSections.overview"), keys: [] },
    {
      id: "volunteers",
      label: t("dashboard.profileSections.volunteers"),
      keys: ["dashboard.opportunityProfile.volunteersSec.title"],
    },
    {
      id: "opportunities",
      label: t("dashboard.volunteerProfile.opportunities"),
      keys: props.agent ? [] : ["dashboard.volunteerProfile.opportunities"],
    },
    {
      id: "network",
      label: t("dashboard.profileSections.network"),
      keys: ["dashboard.volunteers.volunteers", ...(props.agent ? ["dashboard.volunteerProfile.opportunities"] : [])],
    },
    { id: "ngos", label: "NGOs", keys: ["dashboard.organizationProfile.agents.title"] },
    {
      id: "comments",
      label: props.opportunity
        ? t("dashboard.profileSections.commentsAndFeedback")
        : t("dashboard.profileSections.comments"),
      keys: ["dashboard.volunteerProfile.coordinatorComments", "dashboard.opportunityFeedback.title"],
    },
    {
      id: "activity",
      label: t("dashboard.profileSections.activity"),
      keys: [
        "dashboard.communicationSection.title",
        "dashboard.appreciationSection.title",
        "dashboard.volunteerEvents.title",
        "dashboard.volunteerProfile.activityLog",
      ],
    },
    {
      id: "documents",
      label: t("dashboard.volunteerProfile.documents"),
      keys: ["dashboard.volunteerProfile.documents"],
    },
    {
      id: "manage",
      label: t("dashboard.profileSections.manage"),
      keys: [
        "dashboard.volunteerProfile.leadFrom",
        "dashboard.opportunityProfile.duplicateOpportunity",
        "dashboard.opportunityProfile.dangerZone.title",
        "dashboard.agentProfile.dangerZone.title",
        "dashboard.volunteerProfile.dangerZone.title",
      ],
    },
  ];
  const entries = sections.map((section) => {
    const title = section.title.split(" • ")[0];
    const group = groups.find(({ keys }) => keys.some((key) => t(key) === title));
    return { section, group: group?.id ?? "overview" };
  });
  const orderedEntries = entries.filter(({ section }) => section.title !== t("dashboard.opportunityFeedback.title"));
  orderedEntries.push(...entries.filter(({ section }) => section.title === t("dashboard.opportunityFeedback.title")));
  const availableGroups = groups.filter(({ id }) => entries.some((entry) => entry.group === id));
  const preferredGroup = selectedGroup ?? (scrollTo === "coordinator-comments" ? "comments" : "overview");
  const activeGroup = availableGroups.find(({ id }) => id === preferredGroup)?.id ?? availableGroups[0]?.id;

  return (
    <PageContainer>
      <BackButton onClick={() => router.push(ROUTES.dashboard(i18n.language))}>
        <ArrowLeftIcon size={24} />
        {t("dashboard.volunteerProfile.backToDashboard")}
      </BackButton>

      <Heading2>{heading}</Heading2>

      {navigation && (
        <ProfileNavigatorWrapper>
          <ProfileNavigatorContainer
            onClick={() => navigateWithFade(() => navigation.onStep(ProfileNavigationDirection.LEFT))}
          >
            <ArrowLeftIcon size={24} />
            {t("dashboard.profile.prevNgoProfile")}
          </ProfileNavigatorContainer>
          {navigation.options.length > 0 && (
            <Select
              aria-label={t("dashboard.profile.selectNgoProfile")}
              value={navigation.selectedId}
              onChange={(event) => {
                const id = Number(event.target.value);
                navigateWithFade(() => navigation.onSelect(id));
              }}
            >
              {navigation.options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.title}
                </option>
              ))}
            </Select>
          )}
          <ProfileNavigatorContainer
            onClick={() => navigateWithFade(() => navigation.onStep(ProfileNavigationDirection.RIGHT))}
          >
            {t("dashboard.profile.nextNgoProfile")}
            <ArrowRightIcon size={24} />
          </ProfileNavigatorContainer>
        </ProfileNavigatorWrapper>
      )}

      <PageContentContainer $isFading={isFading} $fadeDuration={FADE_DURATION}>
        {header}

        {availableGroups.length > 1 && (
          <ProfileSectionNavigation aria-label={t("dashboard.profileSections.navigation")}>
            {availableGroups.map(({ id, label }) => (
              <Button
                key={id}
                width="auto"
                aria-pressed={id === activeGroup}
                onClick={() => setSelectedGroup(id)}
                backgroundcolor={id === activeGroup ? "var(--color-aubergine)" : "var(--color-orchid-subtle)"}
                textColor={id === activeGroup ? "var(--color-white)" : "var(--color-aubergine)"}
                text={label}
              />
            ))}
          </ProfileSectionNavigation>
        )}
        {availableGroups.map(({ id }) => (
          <ProfileSectionPanel key={id} hidden={id !== activeGroup}>
            {orderedEntries
              .filter((entry) => entry.group === id)
              .map(({ section }) => {
                const compact = section.title === t("dashboard.opportunityFeedback.title");
                const expanded = !!expandedSections[section.title];
                return (
                  <SectionCard
                    key={section.title.split(" • ")[0]}
                    {...section}
                    {...(compact && {
                      headerButtonName: expanded
                        ? t("dashboard.profileSections.hide")
                        : t("dashboard.profileSections.show"),
                      headerButtonExpanded: expanded,
                      onHeaderButtonClick: () =>
                        setExpandedSections((previous) => ({ ...previous, [section.title]: !expanded })),
                      subComponent: <div hidden={!expanded}>{section.subComponent}</div>,
                    })}
                  />
                );
              })}
          </ProfileSectionPanel>
        ))}
      </PageContentContainer>
    </PageContainer>
  );
};

export default ProfilePage;
