import { adminActionErrorKey } from "@/utils/admin-account";
import { getLocalizedErrorMessage } from "@/utils/apiErrors";
import axios from "axios";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

export function useAdminActionError() {
  const { t } = useTranslation();
  const [errorText, setErrorText] = useState<string>();

  const showError = useCallback(
    (error: unknown) => {
      const key = adminActionErrorKey(axios.isAxiosError(error) ? error.response?.data : undefined);
      setErrorText(key ? t(`dashboard.admin.accounts.errors.${key}`) : getLocalizedErrorMessage(error, t));
    },
    [t],
  );
  const clearError = useCallback(() => setErrorText(undefined), []);

  return { errorText, showError, clearError };
}
