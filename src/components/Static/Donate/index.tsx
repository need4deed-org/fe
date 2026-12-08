"use client";
import { Button } from "@/components/core/button";
import { PageLayout } from "@/components/Layout";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { BulletList, Container, ContentSection, Heading, ItemBody, NoteText, SectionHeader } from "../styled";

const DONATION_ACCOUNT = {
  holder: "Club Dialog e. V.",
  bank: "SozialBank",
  iban: "DE79 3702 0500 0020 1944 01",
  bic: "BFSWDE33XXX",
  reference: "need4deed",
};

function Donate() {
  const { t } = useTranslation();

  const copyIban = async () => {
    try {
      await navigator.clipboard.writeText(DONATION_ACCOUNT.iban.replace(/\s/g, ""));
      toast.success(t("donate.copied"));
    } catch {
      toast.error(t("donate.copyFailed"));
    }
  };

  return (
    <PageLayout background="var(--color-magnolia)">
      <Container>
        <Heading>{t("donate.heading")}</Heading>
        <SectionHeader>{t("donate.tagline")}</SectionHeader>
        <ItemBody>{t("donate.intro")}</ItemBody>

        <ContentSection>
          <BulletList data-testid="donation-account">
            <li>
              <strong>{t("donate.holder")}:</strong> {DONATION_ACCOUNT.holder}
            </li>
            <li>
              <strong>{t("donate.bank")}:</strong> {DONATION_ACCOUNT.bank}
            </li>
            <li>
              <strong>IBAN:</strong> {DONATION_ACCOUNT.iban}
            </li>
            <li>
              <strong>BIC:</strong> {DONATION_ACCOUNT.bic}
            </li>
            <li>
              <strong>{t("donate.reference")}:</strong> {DONATION_ACCOUNT.reference}
            </li>
          </BulletList>
          <Button text={t("donate.copyIban")} width="auto" onClick={copyIban} />
          <NoteText>{t("donate.referenceNote")}</NoteText>
        </ContentSection>
      </Container>
    </PageLayout>
  );
}

export default Donate;
