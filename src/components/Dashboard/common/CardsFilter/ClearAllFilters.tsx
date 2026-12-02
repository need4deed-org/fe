import { useTranslation } from "react-i18next";
import { Button } from "@/components/core/buttons";
import { SetFilter } from "./types";
import { getClearFilter } from "./helpers";

interface Props<TFilter> {
  setFilter: SetFilter<TFilter>;
  filter: TFilter;
}

export default function ClearAllFilters<TFilter extends object>({ setFilter, filter }: Props<TFilter>) {
  const { t } = useTranslation();

  const handleClick = () => {
    const clearFilter = getClearFilter(filter);
    setFilter(clearFilter);
  };

  return <Button inline label={t("dashboard.filters.clearAll")} onClick={handleClick} />;
}
