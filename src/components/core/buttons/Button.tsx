"use client";
import styled from "styled-components";
import { Color } from "@/types/Color";
import { MouseEvent } from "react";

export interface ButtonProps {
  type?: "submit" | "button";
  color?: Color;
  inline?: boolean; // Without inline the button is 100% width
  aria?: {
    controls?: string;
    expanded?: boolean;
    describedBy?: string;
    pressed?: boolean;
  };
  label: string;
  disabled?: boolean;
  onClick?: (evt: MouseEvent<HTMLButtonElement>) => void;
}

export function Button({
  type = "button",
  color = "lavender",
  inline = false,
  aria,
  label,
  disabled,
  onClick,
}: ButtonProps) {
  return (
    <StyledButton
      type={type}
      $color={color}
      $inline={inline}
      aria-controls={aria?.controls}
      aria-expanded={aria?.expanded}
      aria-describedby={aria?.describedBy}
      aria-pressed={aria?.pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </StyledButton>
  );
}

const StyledButton = styled.button<{ $color: Color; $inline: boolean }>`
  display: ${({ $inline }) => ($inline ? "-webkit-inline-flex" : "-webkit-flex")};
  display: ${({ $inline }) => ($inline ? "inline-flex" : "flex")};
  justify-content: center;
  align-items: center;
  width: ${({ $inline }) => ($inline ? "auto" : "100%")};
  height: var(--field-size);
  padding-left: var(--large-spacing);
  padding-right: var(--large-spacing);
  background-color: ${({ $color }) =>
    $color === "lavender" ? "var(--lavender)" : $color === "mint" ? "var(--mint)" : "var(--blue)"};
  border-radius: var(--pill-field-border-radius);
  font-weight: var(--bold);
  color: ${({ $color }) =>
    $color === "lavender" ? "var(--white)" : $color === "mint" ? "var(--blue)" : "var(--white)"};
  text-transform: capitalize;
  white-space: nowrap;

  &:hover,
  &:active,
  &:focus-visible {
    background-color: ${({ $color }) =>
      $color === "lavender"
        ? "var(--medium-lavender)"
        : $color === "mint"
          ? "var(--medium-mint)"
          : "var(--medium-blue)"};
  }

  &:disabled {
    background-color: ${({ $color }) =>
      $color === "lavender"
        ? "var(--medium-lavender)"
        : $color === "mint"
          ? "var(--medium-mint)"
          : "var(--medium-blue)"};
    color: ${({ $color }) =>
      $color === "lavender" ? "var(--misty-lavender)" : $color === "mint" ? "var(--misty-blue)" : "var(--misty-blue)"};
  }
`;
