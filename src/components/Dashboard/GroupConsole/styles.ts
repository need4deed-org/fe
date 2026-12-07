import styled from "styled-components";

export const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-24);
  min-width: 0;
`;

export const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-16);

  a {
    color: var(--color-aubergine);
    text-decoration: underline;
  }
`;

export const AgentCard = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
  padding: var(--spacing-24);
  border: var(--border-width-thin) solid var(--color-blue-50);
  border-radius: var(--border-radius-small);
  background: var(--color-white);

  @media (max-width: 767px) {
    padding: var(--spacing-16);
  }
`;

export const AgentHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--spacing-8) var(--spacing-16);

  a {
    color: var(--color-aubergine);
    text-decoration: underline;
  }
`;

export const MemberList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const MemberRow = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-8) var(--spacing-16);
`;

export const MemberMeta = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 200px;
  min-width: 0;
  overflow-wrap: anywhere;
`;
