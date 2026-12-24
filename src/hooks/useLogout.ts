import { ROUTES } from "@/constants/routes";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { cancelLogout, getActiveLanguage, startLogout } from "@/config/axios";
import { apiPathAuthLogout } from "@/config/constants";
import { useMutationQuery } from "@/hooks";
import { clearAuthHint } from "@/utils/helpers";

export const useLogout = (destination: "login" | "home" = "login") => {
  const queryClient = useQueryClient();
  return useMutationQuery<void, unknown>({
    mutationFn: async () => {
      await startLogout();
      try {
        const response = await axios.post(apiPathAuthLogout);
        return response.data;
      } catch (error) {
        cancelLogout();
        throw error;
      }
    },
    noToast: true,
    onSuccessCallback: () => {
      clearAuthHint();
      if (destination === "home") {
        queryClient.clear();
        window.location.replace(ROUTES.home(getActiveLanguage()));
      } else {
        window.location.href = ROUTES.login(getActiveLanguage());
      }
    },
  });
};
