import styled from "styled-components";

export const EventsBackground = styled.div`
  position: absolute;
  inset: 0;
  background-color: var(--color-midnight);
  pointer-events: none;

  .gradient-overlay {
    background-color: color-mix(in srgb, var(--color-midnight) 70%, transparent);
  }
`;
