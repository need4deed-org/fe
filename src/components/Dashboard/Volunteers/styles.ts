import { TableCell } from "@/components/core/common/Table";
import styled from "styled-components";
import { Tooltip } from "../common/ActionButtonWithTooltip/Tooltip";
import { ONETIMER_ACTIVE_COLORS } from "../Profile/common/statusMaps";

export const EngagementCell = styled(TableCell)<{ $isOnetimerActive?: boolean }>`
  ${(props) =>
    props.$isOnetimerActive &&
    `
    padding: 0;
    align-items: stretch;
    background: ${ONETIMER_ACTIVE_COLORS.background};
    color: ${ONETIMER_ACTIVE_COLORS.text};
  `}
`;

export const FullCellTooltip = styled(Tooltip)`
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: var(--spacing-16);
`;
