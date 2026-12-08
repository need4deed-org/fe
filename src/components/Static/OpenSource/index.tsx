"use client";
import { PageLayout } from "@/components/Layout";
import { EMAILS } from "@/constants/emails";
import { Contributors, GITHUB_ORG_URL, OPEN_SOURCE_REPOS } from "@/utils/github-contributors";
import { Trans, useTranslation } from "react-i18next";
import styled from "styled-components";
import {
  AnswerRow,
  Badge,
  BulletList,
  Container,
  ContentSection,
  Dash,
  DashContainer,
  Heading,
  Item,
  ItemBody,
  ItemsList,
  ItemTitle,
  QuestionRow,
  SectionBlock,
  SectionHeader,
  SubHeading,
  TextLink,
} from "../styled";

const STEPS = ["issue", "helpOut", "contract", "pullRequest", "release"];

const ContributorList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 12px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

const CenteredText = styled.p`
  letter-spacing: 0.1px;
  margin: 0;
  text-align: center;
`;

const ContributorChip = styled.li`
  background-color: var(--color-white);
  border-radius: 999px;
  padding: 6px 14px;
`;

function OpenSource({ contributors: { team, volunteers } }: { contributors: Contributors }) {
  const { t } = useTranslation();

  return (
    <PageLayout background="var(--color-magnolia)">
      <Container>
        <Heading>{t("openSource.heading")}</Heading>
        <SectionHeader>{t("openSource.tagline")}</SectionHeader>

        <ContentSection>
          {["why", "what"].map((key) => (
            <SectionBlock key={key}>
              <SubHeading>{t(`openSource.${key}.title`)}</SubHeading>
              <ItemBody>{t(`openSource.${key}.body`)}</ItemBody>
            </SectionBlock>
          ))}

          <SectionBlock>
            <SubHeading>{t("openSource.who.title")}</SubHeading>
            <ItemBody>{t("openSource.who.body")}</ItemBody>
            {volunteers.length > 0 && (
              <>
                <CenteredText>{t("openSource.who.contributors")}</CenteredText>
                <ContributorList data-testid="contributors">
                  {volunteers.map(({ login, profileUrl }) => (
                    <ContributorChip key={login}>
                      <TextLink href={profileUrl} target="_blank" rel="noopener noreferrer">
                        @{login}
                      </TextLink>
                    </ContributorChip>
                  ))}
                </ContributorList>
              </>
            )}
            <CenteredText data-testid="team">
              {team.map(({ login, role, profileUrl }, index) => (
                <span key={login}>
                  {index > 0 && " · "}
                  <TextLink href={profileUrl} target="_blank" rel="noopener noreferrer">
                    @{login}
                  </TextLink>{" "}
                  {t(`openSource.who.roles.${role}`)}
                </span>
              ))}
            </CenteredText>
          </SectionBlock>

          <SectionBlock>
            <SubHeading>{t("openSource.how.title")}</SubHeading>
            <ItemBody>{t("openSource.how.body")}</ItemBody>
            <SectionHeader>{t("openSource.how.repos")}</SectionHeader>
            <BulletList>
              {OPEN_SOURCE_REPOS.map((repo) => (
                <li key={repo}>
                  <TextLink href={`${GITHUB_ORG_URL}/${repo}`} target="_blank" rel="noopener noreferrer">
                    need4deed-org/{repo}
                  </TextLink>{" "}
                  {t(`openSource.repos.${repo}`)}
                </li>
              ))}
            </BulletList>
            <SectionHeader>{t("openSource.how.steps")}</SectionHeader>
            <ItemsList>
              {STEPS.map((key, index) => (
                <Item key={key}>
                  <QuestionRow>
                    <Badge>{index + 1}</Badge>
                    <ItemTitle>{t(`openSource.steps.${key}.title`)}</ItemTitle>
                  </QuestionRow>
                  <AnswerRow>
                    <DashContainer>
                      <Dash />
                    </DashContainer>
                    <ItemBody>{t(`openSource.steps.${key}.body`)}</ItemBody>
                  </AnswerRow>
                </Item>
              ))}
            </ItemsList>
          </SectionBlock>

          <SectionBlock>
            <ItemBody>
              <Trans
                i18nKey="openSource.join"
                values={{ email: EMAILS.contact }}
                components={{ mail: <TextLink href={`mailto:${EMAILS.contact}`} /> }}
              />
            </ItemBody>
          </SectionBlock>
        </ContentSection>
      </Container>
    </PageLayout>
  );
}

export default OpenSource;
