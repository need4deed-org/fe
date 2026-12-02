"use client";
import styled from "styled-components";
import { Icon } from "@phosphor-icons/react";
import { Ref } from "react";

type IconButtonProps = {
  aria: {
    label: string;
    expanded?: boolean;
    controls?: string;
  };
  ref?: Ref<HTMLButtonElement>;
  selected?: boolean;
  Icon: Icon;
  onClick?: () => void;
};

export const IconButton = ({
  aria: { label, expanded, controls },
  ref,
  selected = false,
  Icon,
  onClick,
}: IconButtonProps) => {
  return (
    <Button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      ref={ref}
      $selected={selected}
      onClick={() => onClick && onClick()}
    >
      <Icon aria-hidden />
    </Button>
  );
};

const Button = styled.button<{ $selected: boolean }>`
  display: -webkit-flex;
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  width: var(--field-size);
  height: var(--field-size);
  background-color: ${({ $selected }) => ($selected ? "var(--medium-blue)" : "var(--blue)")};
  border-radius: var(--pill-field-border-radius);

  &:hover,
  &:active,
  &:focus-visible {
    background-color: var(--medium-blue);
  }

  > svg {
    width: var(--field-icon-size);
    height: var(--field-icon-size);
    fill: var(--white);
  }
`;
