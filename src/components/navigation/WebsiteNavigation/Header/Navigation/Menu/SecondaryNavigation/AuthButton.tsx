"use client";
import styled from "styled-components";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/constants/routes";
import Link from "next/link";
import { LinkButton } from "@/components/core/buttons";

export const AuthButton = () => {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const user = useCurrentUser();

  return user ? (
    <LinkButton color="blue" href={ROUTES.dashboard(language)} label={t("website.header.dashboard")} />
  ) : (
    <LinkButton color="blue" href={ROUTES.login(language)} label={t("website.header.login")} />
  );
};
