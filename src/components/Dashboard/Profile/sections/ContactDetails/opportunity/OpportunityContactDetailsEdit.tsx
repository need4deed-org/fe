import { Button } from "@/components/core/buttons/Button";
import { EditableField } from "@/components/EditableField/EditableField";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormButtonRow, FormDetails } from "../../shared/styles";
import { OpportunityContactDetailsFormData } from "./opportunityContactDetailsSchema";

type Props = {
  onCancel: () => void;
  onSubmit: () => void;
  isPending: boolean;
  options: string[];
};

export const OpportunityContactDetailsEdit = ({ onCancel, onSubmit, isPending, options }: Props) => {
  const { t } = useTranslation();
  const {
    control,
    formState: { errors, isValid, isDirty },
  } = useFormContext<OpportunityContactDetailsFormData>();

  return (
    <>
      <FormDetails data-testid="opportunity-contact-details-edit">
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <EditableField
              mode="edit"
              type="radio-list"
              label={t("dashboard.opportunityProfile.contactDetails.name")}
              value={field.value}
              setValue={field.onChange}
              errorMessage={errors.name?.message}
              options={options}
            />
          )}
        />
      </FormDetails>

      <FormButtonRow>
        <Button inline label={t("dashboard.opportunityProfile.contactDetails.cancel")} onClick={onCancel} />
        <Button
          inline
          label={t("dashboard.opportunityProfile.contactDetails.saveChanges")}
          onClick={onSubmit}
          disabled={!isDirty || !isValid || isPending}
        />
      </FormButtonRow>
    </>
  );
};
