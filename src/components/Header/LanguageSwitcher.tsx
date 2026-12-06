import { Lang } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { MenuItem } from "./MenuItem";
import { Paragraph } from "../styled/text";

const en = "EN";
const de = "DE";

const LanguageSwitcherContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--app-header-language-switcher-gap);
`;

const LangButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
`;

interface Props {
  textColor?: string;
}

export function LanguageSwitcher({ textColor }: Props) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleLangChange = (newLang: Lang) => {
    const currentLang = i18n.language;

    if (currentLang !== newLang) {
      const segments = pathname.split("/");

      segments[1] = newLang;

      const newPath = segments.join("/");
      const query = searchParams.toString();

      router.push(query ? `${newPath}?${query}` : newPath);
    }
  };

  return (
    <LanguageSwitcherContainer>
      <LangButton
        type="button"
        lang={Lang.EN}
        aria-label="English"
        aria-current={i18n.language === Lang.EN ? "true" : undefined}
        onClick={() => handleLangChange(Lang.EN)}
      >
        <MenuItem
          text={en}
          color={textColor}
          fontWeight={i18n.language !== Lang.EN ? "var(--app-header-menu-item-fontWeight-secondary)" : undefined}
        />
      </LangButton>

      <Paragraph
        aria-hidden="true"
        color={textColor}
        fontWeight={"var(--app-header-menu-item-fontWeight-secondary)"}
        fontSize="var(--homepage-hero-section-header-menu-item-fontSize)"
      >
        |
      </Paragraph>

      <LangButton
        type="button"
        lang={Lang.DE}
        aria-label="Deutsch"
        aria-current={i18n.language === Lang.DE ? "true" : undefined}
        onClick={() => handleLangChange(Lang.DE)}
      >
        <MenuItem
          text={de}
          color={textColor}
          fontWeight={i18n.language !== Lang.DE ? "var(--app-header-menu-item-fontWeight-secondary)" : undefined}
        />
      </LangButton>
    </LanguageSwitcherContainer>
  );
}
