import { Button } from "@/components/core/buttons";
import { useId } from "react";

import styled from "styled-components";

const Row = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-16);
`;

const DeleteColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--spacing-8);
`;

const HelperText = styled.p`
  font-size: var(--font-size-xs);
  color: var(--color-grey-500);
  margin: 0;
`;

type Props = {
  deleteButtonText: string;
  onDeleteClick: () => void;
  deleteDisabled?: boolean;
  transferButtonText?: string;
  onTransferClick?: () => void;
  blockedMessage?: string;
};

export const DangerZoneButtonRow = ({
  deleteButtonText,
  onDeleteClick,
  deleteDisabled,
  transferButtonText,
  onTransferClick,
  blockedMessage,
}: Props) => {
  const blockedReasonId = useId();

  return (
    <Row>
      {transferButtonText && onTransferClick && <Button inline label={transferButtonText} onClick={onTransferClick} />}
      <DeleteColumn>
        <Button
          inline
          label={deleteButtonText}
          onClick={onDeleteClick}
          disabled={deleteDisabled}
          aria={{ describedBy: deleteDisabled && blockedMessage ? blockedReasonId : undefined }}
        />
        {deleteDisabled && blockedMessage && <HelperText id={blockedReasonId}>{blockedMessage}</HelperText>}
      </DeleteColumn>
    </Row>
  );
};
