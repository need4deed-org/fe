"use client";

import { ErrorMessage, FormInput } from "@/components/core/common";
import { ApiLanguageOption } from "@/components/Dashboard/Profile/sections/VolunteerProfile/hooks";
import { createMapping } from "@/components/Dashboard/Profile/sections/VolunteerProfile/mappingUtils";
import { EditableField } from "@/components/EditableField/EditableField";
import { ApiOptionLists } from "need4deed-sdk";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldLabel, FieldWrapper } from "../styled";
import { DefaultVolunteerRegistrationData } from "../types";

type Props = {
  optionLists?: ApiOptionLists;
};

export function CertificateStep({ optionLists }: Props) {
  const { control } = useFormContext<DefaultVolunteerRegistrationData>();
  const { t } = useTranslation();
  const leadFrom = optionLists?.lead_from ?? [];
  const leadFromMapping = createMapping(optionLists?.lead_from as ApiLanguageOption[]);
  const certOfGoodConductCopyPath = "volunteerRegistration.fields.certOfGoodConduct.";
  const certMeaslesVaccinationCopyPath = "volunteerRegistration.fields.certMeaslesVaccination.";
  return (
    <div>
      <Controller
        name="goodConductCertificate"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.certOfGoodConduct.header")}</FieldLabel>
            <EditableField
              mode="edit"
              type="radio-list"
              value={field.value === undefined ? "" : String(field.value)}
              setValue={(value) => field.onChange(value === "true")}
              options={["true", "false"]}
              labels={[t(`${certOfGoodConductCopyPath}true`), t(`${certOfGoodConductCopyPath}false`)]}
              displayValue={
                field.value === undefined ? undefined : t(`${certOfGoodConductCopyPath}${String(field.value)}`)
              }
              errorMessage={fieldState.error?.message}
            />
            <h6>
              <a href="https://www.berlin.de/laf/engagement/fuehrungszeugnis/" target="_blank" rel="noreferrer">
                {t("volunteerRegistration.fields.certOfGoodConduct.why")}
              </a>
            </h6>
          </FieldWrapper>
        )}
      />

      <Controller
        name="measlesVaccination"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.certMeaslesVaccination.header")}</FieldLabel>
            <EditableField
              mode="edit"
              type="radio-list"
              value={field.value === undefined ? "" : String(field.value)}
              setValue={(value) => field.onChange(value === "true")}
              options={["true", "false"]}
              labels={[t(`${certMeaslesVaccinationCopyPath}true`), t(`${certMeaslesVaccinationCopyPath}false`)]}
              displayValue={
                field.value === undefined ? undefined : t(`${certMeaslesVaccinationCopyPath}${String(field.value)}`)
              }
              errorMessage={fieldState.error?.message}
            />
          </FieldWrapper>
        )}
      />

      <Controller
        name="leadFrom"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.leadFrom")}</FieldLabel>
            <EditableField
              mode="edit"
              type="checkbox-list"
              value={(field.value || []).map((lead) => leadFromMapping.idToTitle[lead])}
              setValue={(value) => {
                const labels = Array.isArray(value) ? value : [value];
                const mappedIds = labels.map((val) => leadFromMapping.titleToId[val]);
                field.onChange(mappedIds);
              }}
              options={leadFrom?.map((a) => a.title)}
              errorMessage={fieldState.error?.message}
            />
          </FieldWrapper>
        )}
      />

      <Controller
        name="comments"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.comments")}</FieldLabel>
            <FormInput value={field.value || ""} onInputChange={(v) => field.onChange(v)} placeHolder="" />
            {fieldState.error?.message ? <ErrorMessage message={fieldState.error.message} /> : null}
          </FieldWrapper>
        )}
      />
    </div>
  );
}
