import { useUpdateVolunteerProfile } from "@/hooks/useUpdateVolunteerProfile";
import { ApiVolunteerGet, OpportunityType, VolunteerType } from "need4deed-sdk";
import { useState } from "react";

export type UseVolunteerTypeDialogReturn = {
  isOpen: boolean;
  isSelected: (type: VolunteerType) => boolean;
  toggle: (type: VolunteerType) => void;
  isSaveDisabled: boolean;
  openDialog: () => void;
  closeDialog: () => void;
  saveDialog: () => void;
};

const sameTypes = (a: readonly VolunteerType[], b: readonly VolunteerType[]) =>
  a.length === b.length && a.every((type) => b.includes(type));

export const useVolunteerTypeDialog = (volunteer: ApiVolunteerGet): UseVolunteerTypeDialogReturn => {
  const { mutate: updateProfile } = useUpdateVolunteerProfile(volunteer.id);
  const original = volunteer.statusTypes ?? [];
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<VolunteerType[]>(original);

  const toggle = (type: VolunteerType) =>
    setSelected((current) => (current.includes(type) ? current.filter((t) => t !== type) : [...current, type]));

  const openDialog = () => {
    setSelected(original);
    setIsOpen(true);
  };

  const saveDialog = () => {
    const statusTypes = Object.values(OpportunityType).filter((type) => selected.includes(type));
    updateProfile({ statusTypes }, { onSuccess: () => setIsOpen(false) });
  };

  return {
    isOpen,
    isSelected: (type) => selected.includes(type),
    toggle,
    isSaveDisabled: sameTypes(selected, original),
    openDialog,
    closeDialog: () => setIsOpen(false),
    saveDialog,
  };
};
