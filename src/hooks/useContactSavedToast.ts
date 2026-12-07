import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import {
  ContactSavedResponse,
  contactSavedToast,
} from "@/components/Dashboard/Profile/sections/ContactDetails/agent/utils/contact-saved-toast";

export function useContactSavedToast(isEdit: boolean) {
  const { t } = useTranslation();
  return (response: ContactSavedResponse) => {
    const { kind, key, params } = contactSavedToast(response, isEdit);
    toast[kind](t(key, params) + (kind === "success" ? " 🎉" : ""));
  };
}
