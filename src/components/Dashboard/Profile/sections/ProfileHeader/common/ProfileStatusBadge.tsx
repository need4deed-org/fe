import { VolunteerStateTypeType } from "need4deed-sdk";
import styled from "styled-components";
import { isEnumValue } from "ts-type-safe";
import { statusColorMap, statusIconMap, StatusValue } from "../../../common/statusMaps";
import { IconWrapper } from "./profileHeaderStyles";
import { Tooltip } from "@/components/Dashboard/common/ActionButtonWithTooltip/Tooltip";

const StyledBadge = styled.div<{
  $bg: string;
  $textColor: string;
}>`
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-4);
  padding: var(--spacing-12);
  border-radius: var(--border-radius-xs);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-24);
  letter-spacing: var(--letter-spacing-tight);
  width: fit-content;
  max-width: 100%;
  background-color: ${({ $bg }) => $bg};
  color: ${({ $textColor }) => $textColor};

  span {
    overflow-wrap: anywhere;
  }
`;

type Props = {
  status: StatusValue;
  label: string;
  showIcon?: boolean;
  backgroundColor?: string;
  textColor?: string;
  tooltip?: string;
};

const DEFAULT_BG = "var(--color-grey-50)";
const DEFAULT_TEXT_COLOR = "var(--color-blue-700)";
const VOLUNTEER_TYPE_TEXT_COLOR = "var(--color-white)";

const isVolunteerType = (status: StatusValue) => isEnumValue(VolunteerStateTypeType, status);

export const ProfileStatusBadge = ({
  status,
  label,
  showIcon = true,
  backgroundColor,
  textColor: customTextColor,
  tooltip,
}: Props) => {
  const bg = backgroundColor ?? statusColorMap[status] ?? DEFAULT_BG;
  const textColor = customTextColor ?? (isVolunteerType(status) ? VOLUNTEER_TYPE_TEXT_COLOR : DEFAULT_TEXT_COLOR);
  const IconComp = statusIconMap[status];

  const badge = (
    <StyledBadge $bg={bg} $textColor={textColor} data-testid="profile-status-badge">
      {showIcon && IconComp && (
        <IconWrapper>
          <IconComp size={20} color={textColor} />
        </IconWrapper>
      )}
      <span>{label}</span>
    </StyledBadge>
  );

  return tooltip ? <Tooltip text={tooltip}>{badge}</Tooltip> : badge;
};
