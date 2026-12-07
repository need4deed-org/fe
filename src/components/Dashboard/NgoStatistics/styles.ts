import styled from "styled-components";

export const TileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--spacing-16);
`;

export const Tile = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
  padding: var(--spacing-16);
  border-radius: var(--border-radius-small);
  background: var(--color-orchid-subtle);
`;

export const TileValue = styled.span`
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-midnight);
`;

export const TileLabel = styled.span`
  color: var(--color-grey-700);
`;

export const StatusList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-8) var(--spacing-24);
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    gap: var(--spacing-8);
  }
`;
