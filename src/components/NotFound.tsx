"use client";
import Link from "next/link";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { PageLayout } from "@/components/Layout";
import { Heading1, Paragraph } from "@/components/styled/text";
import { ROUTES } from "@/constants/routes";

export const NotFound = () => {
  const {
    t,
    i18n: { language },
  } = useTranslation();

  return (
    <PageLayout>
      <Container>
        <Heading1>404</Heading1>
        <Paragraph>{t("notFound.message")}</Paragraph>
        <HomeLink href={ROUTES.home(language)}>{t("notFound.goHome")}</HomeLink>
      </Container>
    </PageLayout>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-16);
  padding: var(--spacing-48) var(--spacing-16);
  text-align: center;
`;

const HomeLink = styled(Link)`
  color: var(--color-midnight);
  font-weight: var(--font-weight-semi-bold);
`;
