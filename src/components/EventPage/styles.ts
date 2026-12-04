import { FlexColumn } from "@/components/styled/FlexColumn";
import { Heading2, Heading3, Heading4 } from "@/components/styled/text";
import styled from "styled-components";

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-20);
  width: 100%;
  margin-top: var(--spacing-32);
  scroll-margin-top: var(--spacing-80, 80px);
`;

export const VolunteerTypes = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-12);
  padding-left: var(--spacing-32);
`;

export const EventType = styled.span<{ $background?: string; $marginBottom?: string }>`
  display: inline-flex;
  align-self: flex-start;
  margin-bottom: ${({ $marginBottom }) => $marginBottom ?? "var(--spacing-20)"};
  padding: 8px 14px;
  border-radius: 999px;
  background: ${({ $background }) => $background ?? "var(--color-midnight)"};
  color: var(--color-white);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  text-transform: capitalize;
`;

export const CardMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
  color: var(--color-grey-500);
`;

export const MetaRow = styled.span`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  min-width: 0;
  gap: var(--spacing-8);
  align-items: start;

  > span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

export const ArchiveSection = styled(FlexColumn)`
  padding-top: clamp(28px, 5vw, 48px);
  border-top: 1px solid var(--color-orchid-light, var(--color-orchid));
`;

export const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-8);
`;

export const ResponsiveHeading2 = styled(Heading2)`
  overflow-wrap: anywhere;
`;

export const MonthHeading = styled(Heading3)`
  margin: 0;
  padding-bottom: var(--spacing-8);
  border-bottom: 1px solid var(--color-grey-200);
  overflow-wrap: anywhere;
`;

export const ArchiveCardTitle = styled(Heading4)`
  margin: 0;
  overflow-wrap: anywhere;
`;
