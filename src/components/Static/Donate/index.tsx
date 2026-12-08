"use client";
import { Button } from "@/components/core/button";
import { PageLayout } from "@/components/Layout";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import styled from "styled-components";
import { Container, Heading, ItemBody, NoteText, SectionHeader } from "../styled";

const DONATION_ACCOUNT = {
  holder: "Club Dialog e. V.",
  bank: "SozialBank",
  iban: "DE79 3702 0500 0020 1944 01",
  bic: "BFSWDE33XXX",
  reference: "need4deed",
};

const AccountBox = styled.dl`
  background-color: var(--color-white);
  border-radius: 16px;
  display: grid;
  gap: 12px 24px;
  grid-template-columns: max-content 1fr;
  margin: 40px 0 16px;
  padding: clamp(20px, 4vw, 32px);

  dt {
    font-weight: 600;
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    row-gap: 4px;

    dd + dt {
      margin-top: 12px;
    }
  }
`;

const IbanRow = styled.dd`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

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

        <AccountBox data-testid="donation-account">
          <dt>{t("donate.holder")}</dt>
          <dd>{DONATION_ACCOUNT.holder}</dd>
          <dt>{t("donate.bank")}</dt>
          <dd>{DONATION_ACCOUNT.bank}</dd>
          <dt>IBAN</dt>
          <IbanRow>
            {DONATION_ACCOUNT.iban}
            <Button text={t("donate.copyIban")} width="auto" padding="8px 16px" onClick={copyIban} />
          </IbanRow>
          <dt>BIC</dt>
          <dd>{DONATION_ACCOUNT.bic}</dd>
          <dt>{t("donate.reference")}</dt>
          <dd>
            <strong>{DONATION_ACCOUNT.reference}</strong>
          </dd>
        </AccountBox>
        <NoteText>{t("donate.referenceNote")}</NoteText>
      </Container>
    </PageLayout>
  );
}

export default Donate;
