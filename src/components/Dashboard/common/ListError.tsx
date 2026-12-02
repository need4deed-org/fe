import { Paragraph } from "@/components/styled/text";
import { getLocalizedErrorMessage } from "@/utils/apiErrors";
import { useTranslation } from "react-i18next";

export function ListError({ error }: { error: unknown }) {
  const { t } = useTranslation();
  return <Paragraph role="alert">{getLocalizedErrorMessage(error, t)}</Paragraph>;
}
