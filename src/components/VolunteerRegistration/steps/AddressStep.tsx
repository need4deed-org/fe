"use client";

import { createMapping } from "@/components/Dashboard/Profile/sections/VolunteerProfile/mappingUtils";
import { ApiLanguageOption } from "@/components/Dashboard/Profile/sections/VolunteerProfile/hooks";
import { LanguageFields } from "@/components/forms/LanguageFields";
import { EditableField } from "@/components/EditableField/EditableField";
import { ErrorMessage, FormInput, PLZChip } from "@/components/core/common";
import { PLZCheckStatus } from "@/utils/plz-check";
import { ApiOptionLists, Lang } from "need4deed-sdk";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldLabel, FieldWrapper } from "../styled";
import { DefaultVolunteerRegistrationData } from "../types";
import { useMemo } from "react";

type Props = {
  optionLists?: ApiOptionLists;
  plzStatus: PLZCheckStatus;
};

export function AddressStep({ optionLists, plzStatus }: Props) {
  const { control, setValue } = useFormContext<DefaultVolunteerRegistrationData>();
  const { t, i18n } = useTranslation();

  const locations = optionLists?.district;
  const locationMapping = createMapping(optionLists?.district as ApiLanguageOption[]);
  const languagesForForm = useMemo(
    () =>
      optionLists?.language?.map((lang) => ({
        id: lang.id,
        title: { [i18n.language as Lang]: lang.title } as Record<Lang, string>,
      })),
    [optionLists?.language, i18n.language],
  );
  return (
    <div>
      <Controller
        name="addressPostcode"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.postcode")}</FieldLabel>
            <FormInput value={field.value || ""} onInputChange={(v) => field.onChange(v)} placeHolder="12345" />
            {fieldState.error?.message ? <ErrorMessage message={fieldState.error.message} /> : null}
            <PLZChip status={plzStatus} />
          </FieldWrapper>
        )}
      />

      <Controller
        name="locations"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.locations.header")}</FieldLabel>
            <EditableField
              mode="edit"
              type="checkbox-list"
              value={(field.value || []).map((location) => locationMapping.idToTitle[location])}
              setValue={(value) => {
                const labels = Array.isArray(value) ? value : [value];
                const mappedIds = labels.map((val) => locationMapping.titleToId[val]);
                field.onChange(mappedIds);
              }}
              options={locations?.map((a) => a.title)}
            />
            {fieldState.error?.message ? <ErrorMessage message={fieldState.error.message} /> : null}
          </FieldWrapper>
        )}
      />

      <Controller
        name="languages"
        control={control}
        render={({ field, fieldState }) => (
          <FieldWrapper>
            <FieldLabel>{t("volunteerRegistration.fields.languages.header")}</FieldLabel>
            <LanguageFields
              languages={field.value}
              t={t}
              onChange={(languages) => {
                const next = languages.map((language) => ({
                  ...language,
                  id: language.language ? Number(language.language) : language.id,
                }));
                if (fieldState.error) field.onChange(next);
                else setValue("languages", next, { shouldDirty: true });
              }}
              availableLanguages={languagesForForm}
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
    </div>
  );
}
