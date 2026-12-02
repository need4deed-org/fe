import styled from "styled-components";
import Link from "next/link";
import { Color } from "@/types/Color";

type LinkButtonProps = {
  color?: Color;
  href: string;
  inline?: boolean;
  label: string;
};

export const LinkButton = ({ color = "lavender", href, inline = false, label }: LinkButtonProps) => {
  return (
    <Button $color={color} href={href} $inline={inline}>
      {label}
    </Button>
  );
};

const Button = styled(Link)<{ $color: Color; $inline: boolean }>`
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
  color: var(--white);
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
`;
