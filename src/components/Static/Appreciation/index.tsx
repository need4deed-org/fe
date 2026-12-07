"use client";
import { PageLayout } from "@/components/Layout";
import { useTranslation } from "react-i18next";
import {
  Container,
  Heading,
  ContentSection,
  SectionBlock,
  SectionHeader,
  ItemsList,
  Item,
  QuestionRow,
  Badge,
  ItemTitle,
  AnswerRow,
  DashContainer,
  Dash,
  ItemBody,
  NoteText,
} from "../styled";

const SECTIONS = [
  { header: "sectionStart", items: ["start", "events", "workshops"] },
  {
    header: "sectionLater",
    note: "laterNote",
    items: ["certificate", "fashion", "checkIn", "support", "freiwilligenpass", "ehrenamtskarte"],
  },
].map((section, index, sections) => ({
  ...section,
  firstNumber: sections.slice(0, index).reduce((count, { items }) => count + items.length, 1),
}));

function Appreciation() {
  const { t } = useTranslation();

  return (
    <PageLayout background="var(--color-magnolia)">
      <Container>
        <Heading>{t("appreciation.heading")}</Heading>
        <SectionHeader>{t("appreciation.tagline")}</SectionHeader>
        <ItemBody>{t("appreciation.intro")}</ItemBody>

        <ContentSection>
          {SECTIONS.map(({ header, note, items, firstNumber }) => (
            <SectionBlock key={header}>
              <SectionHeader>{t(`appreciation.${header}`)}</SectionHeader>
              {note && <NoteText>{t(`appreciation.${note}`)}</NoteText>}
              <ItemsList>
                {items.map((key, index) => (
                  <Item key={key}>
                    <QuestionRow>
                      <Badge>{firstNumber + index}</Badge>
                      <ItemTitle>{t(`appreciation.items.${key}.title`)}</ItemTitle>
                    </QuestionRow>
                    <AnswerRow>
                      <DashContainer>
                        <Dash />
                      </DashContainer>
                      <ItemBody>{t(`appreciation.items.${key}.body`)}</ItemBody>
                    </AnswerRow>
                  </Item>
                ))}
              </ItemsList>
            </SectionBlock>
          ))}
        </ContentSection>
      </Container>
    </PageLayout>
  );
}

export default Appreciation;
