import { BaseCard } from "@/components/styled/container";
import styled from "styled-components";

export const AgentsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--dashboard-volunteers-container-gap);
  padding: var(--large-spacing);
`;

export const ContentRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: var(--dashboard-volunteers-container-gap);

  @media (max-width: 1023px) {
    flex-wrap: wrap;
  }
`;

export const AgentCardListContainer = styled.div`
  display: flex;
  justify-content: left;
  flex: 1;
  min-width: 0;
  --card-width: var(--dashboard-agents-card-width);
`;

export const Card = styled(BaseCard)<{ $cursor?: string }>`
  background-color: var(--color-orchid-subtle);
  width: min(100%, var(--dashboard-agents-card-width));
  height: var(--dashboard-agents-card-height);
  gap: var(--dashboard-agents-card-gap);
  padding: var(--dashboard-agents-card-padding);
  transition:
    transform 0.3s ease-in-out,
    box-shadow 0.3s ease-in-out;
  cursor: ${(props) => props.$cursor || "pointer"};

  text-decoration: none;
  color: inherit;

  &:hover {
    background-color: var(--color-orchid);
  }
`;

export const DistrictContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--dashboard-agents-card-status-tags-div-gap);
  margin-top: var(--dashboard-agents-card-status-tags-div-margin-top);
`;

export const DistrictDiv = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 100%;
  gap: var(--dashboard-agents-card-status-tags-div-gap);
`;

export const CardHeader = styled.div<{ $directory?: boolean }>`
  display: flex;
  justify-content: space-between;
  min-height: var(--agent-profile-section-card-header-height);
  padding-block: ${({ $directory }) => ($directory ? "var(--spacing-8)" : "0")};
`;

export const CardHeaderInfo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  min-width: 0;
  overflow-wrap: anywhere;
  gap: var(--agent-profile-section-card-header-info-gap);
`;

export const CardDetailsInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--agent-profile-section-card-info-gap);
`;
