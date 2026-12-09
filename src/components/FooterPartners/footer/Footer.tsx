import styled from "styled-components";
import { LogoN4D } from "../logos";
import { ContactSocials } from "./ContactSocials";
import { FooterLinks } from "./FooterLinks";
import { useScreenType } from "@/context/DeviceContext";
import { ScreenTypes } from "@/config/constants";
import { FooterLink } from "@/types/FooterLink";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "react-i18next";

const FooterContainer = styled.div`
  display: flex;
  flex-direction: var(--homepage-footer-partners-section-footer-container-flex-direction);
  justify-content: var(--homepage-footer-partners-section-footer-container-justify-content);
  min-height: var(--homepage-footer-partners-section-footer-container-height);
  gap: var(--homepage-footer-partners-section-footer-container-gap);

  @media (max-width: 359px) {
    flex-direction: column;
    min-height: auto;
    gap: 32px;
  }
`;

const FooterLinksN4DLogoContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;

  @media (max-width: 359px) {
    width: 100%;
  }
`;

interface FooterLinksContainerProps {
  "flex-direction"?: string;
}

const FooterLinksContainer = styled.div<FooterLinksContainerProps>`
  display: flex;
  justify-content: space-between;
  flex-direction: ${(props) => props["flex-direction"] || "row"};
  row-gap: var(--homepage-footer-partners-section-footer-links-container-gap);
  width: var(--homepage-footer-partners-section-footer-links-container-width);
`;

const getLinks = (lang: string): [FooterLink[], FooterLink[]] => [
  [
    ["homepage.footer.about", ROUTES.about(lang)],
    ["homepage.footer.forOrganisations", ROUTES.forOrganizations(lang)],
    ["homepage.footer.appreciation", ROUTES.appreciation(lang)],
    ["homepage.footer.donate", ROUTES.donate(lang)],
    ["homepage.footer.faq", ROUTES.faq(lang)],
    ["homepage.footer.openSource", ROUTES.openSource(lang)],
  ],
  [
    ["homepage.footer.legalNotice", ROUTES.legal(lang)],
    ["homepage.footer.privacy", ROUTES.privacy(lang)],
    ["homepage.footer.vpa", ROUTES.agreement(lang)],
  ],
];

const desktopFooter = (links1: FooterLink[], links2: FooterLink[]) => (
  <FooterContainer>
    <LogoN4D />
    <FooterLinksContainer>
      <FooterLinks links={links1} />
      <FooterLinks links={links2} />
      <ContactSocials />
    </FooterLinksContainer>
  </FooterContainer>
);

const tabletFooter = (links1: FooterLink[], links2: FooterLink[]) => (
  <FooterContainer>
    <LogoN4D />
    <FooterLinksContainer flex-direction="column">
      <FooterLinksContainer>
        <FooterLinks links={links1} />
        <FooterLinks links={links2} />
      </FooterLinksContainer>
      <ContactSocials />
    </FooterLinksContainer>
  </FooterContainer>
);

const mobileFooter = (links1: FooterLink[], links2: FooterLink[]) => (
  <FooterContainer>
    <FooterLinksN4DLogoContainer>
      <FooterLinks links={links1} />
      <LogoN4D />
    </FooterLinksN4DLogoContainer>
    <FooterLinks links={links2} />
    <ContactSocials />
  </FooterContainer>
);

const footers = {
  [ScreenTypes.DESKTOP]: desktopFooter,
  [ScreenTypes.TABLET]: tabletFooter,
  [ScreenTypes.MOBILE]: mobileFooter,
};

export function Footer() {
  const screenType = useScreenType();
  const { i18n } = useTranslation();

  return footers[screenType](...getLinks(i18n.language));
}
export default Footer;
