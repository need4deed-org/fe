"use client";

import { Button } from "@/components/core/button";
import { Select } from "@/components/core/common/select";
import { Modal } from "@/components/core/modal";
import { Paragraph } from "@/components/styled/text";
import { AdminAccountActionInput, useAdminAccountAction } from "@/hooks/useAdminAccounts";
import { accountStatus } from "@/utils/admin-account";
import { AdminAssignableRole, ADMIN_ASSIGNABLE_ROLES, ApiUserGet, UserRole } from "need4deed-sdk";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { useAdminActionError } from "./useAdminActionError";

const prefix = "dashboard.admin.accounts.manage";

const ROLE_LABEL_KEYS: Record<AdminAssignableRole, string> = {
  [UserRole.COORDINATOR]: "dashboard.discussions.roles.coordinator",
  [UserRole.ADMIN]: "dashboard.discussions.roles.admin",
};

type Props = {
  account: ApiUserGet;
  onClose: () => void;
};

export function ManageAccountDialog({ account: initialAccount, onClose }: Props) {
  const { t } = useTranslation();
  const { runAction, isPending } = useAdminAccountAction();
  const { errorText, showError, clearError } = useAdminActionError();
  const [account, setAccount] = useState(initialAccount);
  const [role, setRole] = useState<AdminAssignableRole>(
    account.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.COORDINATOR,
  );
  const [notice, setNotice] = useState<string>();
  const status = accountStatus(account);
  const isNgo = account.role === UserRole.AGENT;
  const close = useCallback(() => {
    if (!isPending) onClose();
  }, [isPending, onClose]);

  const run = (input: AdminAccountActionInput, successKey: string) => {
    clearError();
    setNotice(undefined);
    runAction(input, {
      onSuccess: (response) => {
        const updated = response?.data;
        if (updated) setAccount((previous) => ({ ...previous, ...updated }));
        setNotice(t(`${prefix}.${successKey}`));
      },
      onError: showError,
    });
  };

  return (
    <Modal isOpen onClose={close} closeOnOutsideClick={false}>
      <Content>
        <Title>{t(`${prefix}.title`)}</Title>
        <Paragraph margin={0}>
          {[account.fullName?.trim(), account.email, t(`dashboard.admin.accounts.${status}`)]
            .filter(Boolean)
            .join(" · ")}
        </Paragraph>

        <Section>
          <SectionTitle>{t(`${prefix}.role`)}</SectionTitle>
          {isNgo ? (
            <Paragraph margin={0} color="var(--color-grey-500)">
              {t(`${prefix}.ngoRole`)}
            </Paragraph>
          ) : (
            <Row>
              <Select
                aria-label={t(`${prefix}.role`)}
                value={role}
                disabled={isPending}
                onChange={(event) => setRole(event.target.value as AdminAssignableRole)}
              >
                {ADMIN_ASSIGNABLE_ROLES.map((value) => (
                  <option key={value} value={value}>
                    {t(ROLE_LABEL_KEYS[value])}
                  </option>
                ))}
              </Select>
              <Button
                text={t(`${prefix}.saveRole`)}
                width="auto"
                disabled={isPending || role === account.role}
                onClick={() => run({ userId: account.id, action: "role", role }, "roleSaved")}
              />
            </Row>
          )}
        </Section>

        <Section>
          <SectionTitle>{t(`${prefix}.password`)}</SectionTitle>
          <Paragraph margin={0}>{t(`${prefix}.passwordHelper`)}</Paragraph>
          <Row>
            <Button
              text={t(`${prefix}.sendReset`)}
              width="auto"
              disabled={isPending || status !== "active"}
              onClick={() => run({ userId: account.id, action: "passwordReset" }, "resetSent")}
            />
          </Row>
        </Section>

        {status !== "unverified" && (
          <Section>
            <SectionTitle>{t(`${prefix}.access`)}</SectionTitle>
            <Paragraph margin={0}>
              {t(status === "active" ? `${prefix}.deactivateHelper` : `${prefix}.reactivateHelper`)}
            </Paragraph>
            <Row>
              {status === "active" ? (
                <Button
                  text={t(`${prefix}.deactivate`)}
                  width="auto"
                  disabled={isPending}
                  onClick={() => run({ userId: account.id, action: "deactivate" }, "deactivated")}
                />
              ) : (
                <Button
                  text={t(`${prefix}.reactivate`)}
                  width="auto"
                  disabled={isPending}
                  onClick={() => run({ userId: account.id, action: "reactivate" }, "reactivated")}
                />
              )}
            </Row>
          </Section>
        )}

        <div aria-live="polite">
          {errorText && (
            <Paragraph margin={0} color="var(--color-red-600)">
              {errorText}
            </Paragraph>
          )}
          {notice && <Paragraph margin={0}>{notice}</Paragraph>}
        </div>

        <Footer>
          <Button
            text={t(`${prefix}.close`)}
            width="auto"
            disabled={isPending}
            backgroundcolor="transparent"
            textColor="var(--color-aubergine)"
            border="var(--border-width-medium) solid var(--color-aubergine)"
            onClick={close}
          />
        </Footer>
      </Content>
    </Modal>
  );
}

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-24);
`;

const Title = styled.h3`
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-24);
  line-height: var(--line-height-32);
  color: var(--color-midnight);
  margin: 0;
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
`;

const SectionTitle = styled.h4`
  font-weight: var(--font-weight-semi-bold);
  font-size: var(--text-p-font-size);
  color: var(--color-midnight);
  margin: 0;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-12);
  align-items: center;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
`;
