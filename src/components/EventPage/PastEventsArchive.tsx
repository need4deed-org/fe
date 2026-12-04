"use client";
import { Button } from "@/components/core/button";
import { Card, CardGrid } from "@/components/styled/card-grid";
import { FlexColumn } from "@/components/styled/FlexColumn";
import { Paragraph } from "@/components/styled/text";
import { formatEventDate, groupEventsByMonth } from "@/utils/events";
import { CalendarBlankIcon, MapPinIcon, UsersThreeIcon } from "@phosphor-icons/react";
import type { TFunction } from "i18next";
import { ApiEventN4DGetList, EventN4DType } from "need4deed-sdk";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArchiveCardTitle,
  ArchiveSection,
  CardMeta,
  EventType,
  FilterBar,
  MetaRow,
  MonthHeading,
  ResponsiveHeading2,
} from "./styles";

export type ArchiveFilter = "all" | EventN4DType;

export function getEventTypeLabel(type: EventN4DType, t: TFunction) {
  return type === EventN4DType.PARTY
    ? t("dashboard.calendar.createForm.typeParty")
    : t("dashboard.calendar.createForm.typeWorkshop");
}

interface PastEventsArchiveProps {
  events: ApiEventN4DGetList[];
}

export function PastEventsArchive({ events }: PastEventsArchiveProps) {
  const { t, i18n } = useTranslation();
  const [filter, setFilter] = useState<ArchiveFilter>("all");

  const filteredEvents = filter === "all" ? events : events.filter((event) => event.type === filter);

  const monthGroups = groupEventsByMonth(filteredEvents, i18n.language);

  if (events.length === 0) return null;

  const filterOptions: { value: ArchiveFilter; label: string }[] = [
    { value: "all", label: t("eventPage.archive.filterAll") },
    { value: EventN4DType.PARTY, label: t("eventPage.archive.filterEvents") },
    { value: EventN4DType.WORKSHOP, label: t("eventPage.archive.filterWorkshops") },
  ];

  return (
    <ArchiveSection as="section" $gap="var(--spacing-32)" aria-labelledby="past-events-heading">
      <FlexColumn $gap="var(--spacing-16)">
        <FlexColumn $gap="var(--spacing-8)">
          <ResponsiveHeading2 id="past-events-heading" margin={0}>
            {t("eventPage.archive.heading")}
          </ResponsiveHeading2>
          <Paragraph margin={0}>{t("eventPage.archive.intro")}</Paragraph>
        </FlexColumn>

        <FilterBar role="group" aria-label={t("eventPage.archive.filterLabel")}>
          {filterOptions.map((option) => {
            const isSelected = filter === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                text={option.label}
                aria-pressed={isSelected}
                onClick={() => setFilter(option.value)}
                height="40px"
                padding="0 var(--spacing-20)"
                textFontSize="var(--font-size-sm)"
                textFontWeight="var(--font-weight-semibold)"
                backgroundcolor={isSelected ? "var(--color-midnight)" : "var(--color-white)"}
                textColor={isSelected ? "var(--color-white)" : "var(--color-midnight)"}
                border={
                  isSelected
                    ? "1px solid var(--color-midnight)"
                    : "1px solid var(--color-orchid-light, var(--color-orchid))"
                }
              />
            );
          })}
        </FilterBar>
      </FlexColumn>

      {monthGroups.length === 0 ? (
        <Paragraph color="var(--color-grey-500)">{t("eventPage.archive.emptyFilter")}</Paragraph>
      ) : (
        <FlexColumn $gap="var(--spacing-32)">
          {monthGroups.map((group) => (
            <FlexColumn key={group.key} $gap="var(--spacing-16)">
              <MonthHeading>{group.label}</MonthHeading>

              <CardGrid>
                {group.events.map((event) => {
                  const hostName = event.hostName?.trim();
                  const location = event.address?.trim() || event.locationComment?.trim();
                  const shortDescription = event.shortDescription?.trim();

                  return (
                    <Card key={event.id}>
                      <EventType
                        $marginBottom="0"
                        $background={event.type === EventN4DType.WORKSHOP ? "var(--color-aubergine)" : undefined}
                      >
                        {getEventTypeLabel(event.type, t)}
                      </EventType>
                      <ArchiveCardTitle>{event.title}</ArchiveCardTitle>
                      {shortDescription && <Paragraph margin={0}>{shortDescription}</Paragraph>}
                      <CardMeta>
                        <MetaRow>
                          <CalendarBlankIcon size={20} aria-hidden />
                          <span>{formatEventDate(event, i18n.language)}</span>
                        </MetaRow>
                        {hostName && (
                          <MetaRow>
                            <UsersThreeIcon size={20} aria-hidden />
                            <span>{t("eventPage.archive.hostedBy", { name: hostName })}</span>
                          </MetaRow>
                        )}
                        {location && (
                          <MetaRow>
                            <MapPinIcon size={20} aria-hidden />
                            <span>{location}</span>
                          </MetaRow>
                        )}
                      </CardMeta>
                    </Card>
                  );
                })}
              </CardGrid>
            </FlexColumn>
          ))}
        </FlexColumn>
      )}
    </ArchiveSection>
  );
}

export default PastEventsArchive;
