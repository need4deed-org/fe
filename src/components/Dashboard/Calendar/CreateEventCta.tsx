import { Button } from "@/components/core/buttons/Button";
import { useTranslation } from "react-i18next";

interface Props {
  onCreate: () => void;
}

export function CreateEventCta({ onCreate }: Props) {
  const { t } = useTranslation();
  return <Button inline color="mint" label={t("dashboard.calendar.createEvent")} onClick={onCreate} />;
}
