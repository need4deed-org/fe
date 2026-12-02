import { ROUTES } from "@/constants/routes";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";

import { Button } from "../core/buttons";
import { BaseFooterContainer } from "../styled/container";

export default function Footer() {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  return (
    <BaseFooterContainer id="footer-container">
      <Button
        inline
        color="blue"
        onClick={() => {
          router.push(ROUTES.volunteer(i18n.language));
        }}
        label={t("website.volunteeringCategories.footerButton")}
      />
    </BaseFooterContainer>
  );
}
