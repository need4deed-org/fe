import { Select } from "@/components/core/common/select";
import { Table, TableContainer } from "@/components/core/common/Table";
import styled from "styled-components";

export const DialogFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
  --form-input-container-height: var(--button-height);
  --form-input-container-border-radius: var(--button-border-radius);
  --form-input-container-padding: 0 var(--spacing-24);
  --form-input-container-border: 1px solid var(--color-grey-200);
  --form-input-container-border-focus: 2px solid var(--color-green-200);
  --form-input-container-border-error: 2px solid var(--color-red-600);
  --form-input-fontSize: var(--text-p-font-size);
`;

export const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
  color: var(--color-midnight);
  font-size: var(--text-p-font-size);
  font-weight: var(--font-weight-semi-bold);
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
`;

export const FieldHeading = styled.span`
  color: var(--color-midnight);
  font-size: var(--text-p-font-size);
  font-weight: var(--font-weight-semi-bold);
`;

export const FullWidthSelect = styled(Select)`
  width: 100%;

  > select {
    width: 100%;
  }
`;

export const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-24);
  max-width: var(--dashboard-admin-group-container-max-width);
  padding: var(--large-spacing);
`;

export const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-16);

  @media (max-width: 767px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const ScrollableTableContainer = styled(TableContainer)`
  overflow-x: auto;
`;

export const GroupsTable = styled(Table)`
  min-width: var(--dashboard-admin-group-table-min-width);
`;

export const ScopeInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
`;

export const ScopeKind = styled.span`
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semi-bold);
  color: var(--color-grey-500);
`;
