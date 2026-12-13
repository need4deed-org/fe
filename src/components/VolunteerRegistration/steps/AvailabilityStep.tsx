"use client";

import { createMapping } from "@/components/Dashboard/Profile/sections/VolunteerProfile/mappingUtils";
import { ApiLanguageOption } from "@/components/Dashboard/Profile/sections/VolunteerProfile/hooks";
import { EditableField } from "@/components/EditableField/EditableField";
import { ErrorMessage } from "@/components/core/common";
import { AvailabilityGrid } from "@/components/forms/AvailabilityGrid";
import { ApiOptionLists, Lang } from "need4deed-sdk";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldLabel, FieldWrapper } from "../styled";
import { DefaultVolunteerRegistrationData } from "../types";

type Props = {
  optionLists?: ApiOptionLists;
};

export function AvailabilityStep({ optionLists }: Props) {
  const { control } = useFormContext<DefaultVolunteerRegistrationData>();
  const { t, i18n } = useTranslation();
  const activities = optionLists?.activity;
  const skills = optionLists?.skill;
  const activityMapping = createMapping(optionLists?.activity as ApiLanguageOption[]);
  const skillMapping = createMapping(optionLists?.skill as ApiLanguageOption[]);

  return (
    <div>
      <Controller
        name="availability"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.availability.header")}</FieldLabel>
            <AvailabilityGrid
              availability={field.value}
              onChange={(e) => field.onChange(e)}
              t={t}
              currentLanguage={i18n.language as Lang}
            />
            {fieldState.error?.message && (
              <ErrorMessage
                message={fieldState.error.message}
                paddingLeft="calc(var(--editableField-fieldWrapper-label-width) + var(--editableField-fieldWrapper-gap))"
              />
            )}
          </FieldWrapper>
        )}
      />

      <Controller
        name="activities"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.activities.header")}</FieldLabel>
            <EditableField
              mode="edit"
              type="checkbox-list"
              value={(field.value || []).map((activity) => activityMapping.idToTitle[activity as number])}
              setValue={(value) => {
                const labels = Array.isArray(value) ? value : [value];
                const mappedIds = labels.map((val) => activityMapping.titleToId[val]);
                field.onChange(mappedIds);
              }}
              options={activities?.map((a) => a.title)}
              errorMessage={fieldState.error?.message}
            />
          </FieldWrapper>
        )}
      />

      <Controller
        name="skills"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.skills.header")}</FieldLabel>
            <EditableField
              mode="edit"
              type="checkbox-list"
              dropdownDirection="up"
              value={(field.value || []).map((skill) => skillMapping.idToTitle[skill as number])}
              setValue={(value) => {
                const labels = Array.isArray(value) ? value : [value];
                const mappedIds = labels.map((val) => skillMapping.titleToId[val]);
                field.onChange(mappedIds);
              }}
              options={skills?.map((a) => a.title)}
              errorMessage={fieldState.error?.message}
            />
          </FieldWrapper>
        )}
      />
    </div>
  );
}
