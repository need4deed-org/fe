import { DashboardRoutes } from "@/config/constants";
import { useAssignVolunteerOwner } from "@/hooks/useAssignVolunteerOwner";
import { useQueryClient } from "@tanstack/react-query";
import { ApiVolunteerGet } from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useStatusDialog, UseStatusDialogReturn } from "../common/useStatusDialog";

export const NO_OWNER = 0;

export type UseVolunteerOwnerDialogReturn = UseStatusDialogReturn<number>;

export const useVolunteerOwnerDialog = (volunteer: ApiVolunteerGet): UseVolunteerOwnerDialogReturn => {
  const { mutate: assignOwner } = useAssignVolunteerOwner();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const current = volunteer.ownerAgentId ?? NO_OWNER;

  const onSave = (ownerAgentId: number, { onSuccess }: { onSuccess: () => void }) => {
    assignOwner(
      { volunteerId: volunteer.id, ownerAgentId: ownerAgentId === NO_OWNER ? null : ownerAgentId },
      {
        onSuccess: (response) => {
          onSuccess();
          if (response?.data) {
            toast.success(t("dashboard.volunteerProfile.profileSection.saveSuccess"));
            queryClient.invalidateQueries({ queryKey: ["volunteer", String(volunteer.id)] });
            return;
          }
          toast.info(t("dashboard.volunteerProfile.ownerMovedAway"));
          router.replace(`/${i18n.language}${DashboardRoutes.Volunteers}`);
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
