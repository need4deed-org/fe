import { DashboardRoutes } from "@/config/constants";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useUpdateVolunteerProfile } from "@/hooks/useUpdateVolunteerProfile";
import { ApiVolunteerGet } from "need4deed-sdk";
import { useStatusDialog, UseStatusDialogReturn } from "../common/useStatusDialog";

export const NO_OWNER = 0;

export type UseVolunteerOwnerDialogReturn = UseStatusDialogReturn<number>;

export const useVolunteerOwnerDialog = (volunteer: ApiVolunteerGet): UseVolunteerOwnerDialogReturn => {
  const { mutate: updateProfile } = useUpdateVolunteerProfile(volunteer.id);
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const current = volunteer.ownerAgentId ?? NO_OWNER;

  const onSave = (ownerAgentId: number, { onSuccess }: { onSuccess: () => void }) => {
    updateProfile(
      { ownerAgentId: ownerAgentId === NO_OWNER ? null : ownerAgentId },
      {
        onSuccess: (response) => {
          onSuccess();
          if (!response?.data) {
            toast.info(t("dashboard.volunteerProfile.ownerMovedAway"));
            router.replace(`/${i18n.language}${DashboardRoutes.Volunteers}`);
          }
        },
      },
    );
  };

  const dialog = useStatusDialog<number>({ initial: current, onSave });

  const openDialog = () => {
    dialog.setSelected(current);
    dialog.openDialog();
  };

  return { ...dialog, openDialog };
};
