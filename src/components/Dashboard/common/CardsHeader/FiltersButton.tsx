import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/core/buttons";
import { FadersIcon } from "@phosphor-icons/react";

interface Props {
  setIsFiltersOpen: (isOpen: boolean) => void;
}

export default function FiltersButton({ setIsFiltersOpen }: Props) {
  const { t } = useTranslation();

  return (
    <IconButton
      aria={{
        label: t("dashboard.filters.button"),
      }}
      Icon={FadersIcon}
      onClick={() => setIsFiltersOpen(true)}
    />
  );
}
