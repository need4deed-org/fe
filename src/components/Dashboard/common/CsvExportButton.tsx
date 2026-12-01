import { useTranslation } from "react-i18next";
import styled from "styled-components";

type Props = {
  onClick: () => void;
  disabled?: boolean;
};

export function CsvExportButton({ onClick, disabled }: Props) {
  const { t } = useTranslation();
  return (
    <ExportButton type="button" onClick={onClick} disabled={disabled}>
      {t("dashboard.common.csvExport")}
    </ExportButton>
  );
}

const ExportButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
`;
