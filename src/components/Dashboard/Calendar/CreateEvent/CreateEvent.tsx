"use client";
import { PageLayout } from "@/components/Layout";
import { ROUTES } from "@/constants/routes";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { EventN4DType, Lang, type ApiEventN4DCreate, type ApiEventN4DPatch } from "need4deed-sdk";
import Button from "@/components/core/button/Button/Button";
import { TypePLZ } from "@/components/forms/types";
import { isEmptyOrValidPLZ } from "@/components/forms/utils";
import { useCreateEvent, useEvent, useUpdateEvent } from "@/hooks";
import { useCheckPLZ } from "@/hooks/use-check-plz";

import { StepDateTime } from "./StepDateTime";
import { StepLocation } from "./StepLocation";
import { DESCRIPTION_MAX, SHORT_DESCRIPTION_MAX, StepTitle } from "./StepTitle";

export interface EventFormData {
  type: EventN4DType;
  title: string;
  description: string;
  hostName: string;
  street: string;
  houseNumber: string;
  postcode: string;
  registrationLink: string;
  signUpQuestion: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  unstructuredAddress: boolean;
  listed: boolean;
}

const TOTAL_STEPS = 3;

interface Props {
  eventId?: number;
}

function dateParts(value?: Date) {
  if (!value) return { date: "", time: "" };
  const parsed = new Date(value);
  return {
    date: `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`,
    time: `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`,
  };
}

function parseAddress(address = "") {
  const match = address.match(/^(.*)\s+(\S+),\s*(\d{5})/);
  return match
    ? { street: match[1], houseNumber: match[2], postcode: match[3], unstructuredAddress: false }
    : { street: address, houseNumber: "", postcode: "", unstructuredAddress: Boolean(address) };
}

function truncateText(text: string, maxCodePoints: number) {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let result = "";
  let length = 0;
  for (const { segment } of segmenter.segment(text)) {
    const segmentLength = Array.from(segment).length;
    if (length + segmentLength > maxCodePoints) break;
    result += segment;
    length += segmentLength;
  }
  return result.trimEnd();
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function CreateEvent({ eventId }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledDate = searchParams.get("date") ?? "";

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<EventFormData>({
    type: EventN4DType.WORKSHOP,
    title: "",
    description: "",
    hostName: "",
    street: "",
    houseNumber: "",
    postcode: "",
    registrationLink: "",
    signUpQuestion: "",
    startDate: prefilledDate,
    startTime: "",
    endDate: prefilledDate,
    endTime: "",
    unstructuredAddress: false,
    listed: true,
  });
  const [initializedEventId, setInitializedEventId] = useState<number | null>(null);
  const { data: editingEvent, isLoading, isError } = useEvent(eventId);

  useEffect(() => {
    if (!eventId || !editingEvent || initializedEventId === eventId) return;
    const start = dateParts(editingEvent.date);
    const end = dateParts(editingEvent.dateEnd ?? editingEvent.date);
    setFormData({
      type: editingEvent.type,
      title: editingEvent.title,
      description: editingEvent.description,
      hostName: editingEvent.hostName ?? "",
      ...parseAddress(editingEvent.address),
      registrationLink: editingEvent.linkRSVP ?? "",
      signUpQuestion: editingEvent.signUpQuestion ?? "",
      startDate: start.date,
      startTime: start.time,
      endDate: end.date,
      endTime: end.time,
      listed: editingEvent.listed ?? true,
    });
    setInitializedEventId(eventId);
  }, [editingEvent, eventId, initializedEventId]);

  const update = (fields: Partial<EventFormData>) =>
    setFormData((prev) => ({
      ...prev,
      ...fields,
      unstructuredAddress: "houseNumber" in fields || "postcode" in fields ? false : prev.unstructuredAddress,
    }));

  const savedPostcode = editingEvent ? parseAddress(editingEvent.address).postcode : "";
  const plz = useCheckPLZ(formData.unstructuredAddress ? "" : formData.postcode, {
    scope: TypePLZ.BERLIN,
    savedPLZ: savedPostcode,
  });
  const postcode = formData.postcode.trim();
  const isPostcodeValid = isEmptyOrValidPLZ(postcode, TypePLZ.BERLIN, savedPostcode);
  const showPostcodeError = !isPostcodeValid && (postcode.length >= 5 || /\D/.test(postcode));

  const handleNext = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  const handleBack = () => {
    if (step === 1) {
      router.push(ROUTES.calendar(i18n.language));
    } else {
      setStep((s) => s - 1);
    }
  };
  const handleCancel = () => router.push(ROUTES.calendar(i18n.language));

  const returnToEvents = () => router.push(ROUTES.calendar(i18n.language));
  const createEvent = useCreateEvent(returnToEvents);
  const updateEvent = useUpdateEvent(eventId ?? 0, returnToEvents);

  const translation = {
    language: i18n.language === Lang.DE ? Lang.DE : Lang.EN,
    title: formData.title,
    subTitle: editingEvent?.subTitle,
    menuTitle: formData.title,
    locationComment: editingEvent?.locationComment,
    description: formData.description,
    shortDescription: truncateText(formData.description.trim(), SHORT_DESCRIPTION_MAX),
    additionalTitle: editingEvent?.additionalTitle,
    additionalInfo: editingEvent?.additionalInfo,
  };
  const address = formData.unstructuredAddress
    ? formData.street.trim()
    : `${formData.street.trim()} ${formData.houseNumber.trim()}, ${postcode} Berlin`;
  const toBasePayload = () => ({
    date: new Date(`${formData.startDate}T${formData.startTime}`),
    dateEnd: new Date(`${formData.endDate}T${formData.endTime}`),
    type: formData.type,
    linkRSVP: formData.registrationLink.trim() || null,
    address,
  });
  const hostName = formData.hostName.trim();
  const signUpQuestion = formData.signUpQuestion.trim();
  const toCreatePayload = (): ApiEventN4DCreate => ({
    ...toBasePayload(),
    ...(hostName ? { hostName } : {}),
    ...(signUpQuestion ? { signUpQuestion } : {}),
    active: false,
    listed: formData.listed,
    translations: [translation],
  });
  const toUpdatePayload = (): ApiEventN4DPatch => {
    const translationChanged =
      formData.title !== editingEvent?.title || formData.description !== editingEvent?.description;

    return {
      ...toBasePayload(),
      ...(hostName !== (editingEvent?.hostName ?? "").trim() ? { hostName: hostName || null } : {}),
      ...(signUpQuestion !== (editingEvent?.signUpQuestion ?? "").trim()
        ? { signUpQuestion: signUpQuestion || null }
        : {}),
      ...(formData.listed !== (editingEvent?.listed ?? true) ? { listed: formData.listed } : {}),
      ...(translationChanged ? { translations: [translation] } : {}),
    };
  };

  const handleSubmit = () => (eventId ? updateEvent.mutate(toUpdatePayload()) : createEvent.mutate(toCreatePayload()));

  const isNextEnabled = () => {
    if (step === 1)
      return (
        formData.title.trim().length > 0 &&
        formData.description.trim().length > 0 &&
        formData.description.length <= DESCRIPTION_MAX
      );
    if (step === 2)
      return (
        formData.street.trim().length > 0 &&
        (formData.unstructuredAddress ||
          (formData.houseNumber.trim().length > 0 && postcode.length > 0 && isPostcodeValid && !plz.blocksSubmit)) &&
        (!formData.registrationLink.trim() ||
          formData.registrationLink === editingEvent?.linkRSVP ||
          isHttpUrl(formData.registrationLink))
      );
    if (step === 3) {
      const start = new Date(`${formData.startDate}T${formData.startTime}`);
      const end = new Date(`${formData.endDate}T${formData.endTime}`);
      return Boolean(formData.startDate && formData.startTime && formData.endDate && formData.endTime && end > start);
    }
    return false;
  };

  if (eventId && isLoading)
    return (
      <PageLayout background="var(--color-orchid-subtle)">
        <PageContent>
          <StateMessage role="status">{t("dashboard.calendar.editLoading")}</StateMessage>
        </PageContent>
      </PageLayout>
    );
  if (eventId && !isLoading && (isError || !editingEvent))
    return (
      <PageLayout background="var(--color-orchid-subtle)">
        <PageContent>
          <StateMessage role="alert">
            <p>{t("dashboard.calendar.editLoadError")}</p>
            <Button
              text={t("dashboard.calendar.backToCalendar")}
              onClick={returnToEvents}
              width="auto"
              padding="var(--button-padding)"
            />
          </StateMessage>
        </PageContent>
      </PageLayout>
    );

  return (
    <PageLayout background="var(--color-orchid-subtle)">
      <PageContent>
        <ProgressBar>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <ProgressSegment key={i} $active={i < step} />
          ))}
        </ProgressBar>

        <Card>
          {step === 1 && (
            <StepTitle
              type={formData.type}
              title={formData.title}
              description={formData.description}
              hostName={formData.hostName}
              onChange={update}
              onNext={handleNext}
              onCancel={handleCancel}
              isNextEnabled={isNextEnabled()}
            />
          )}
          {step === 2 && (
            <StepLocation
              street={formData.street}
              houseNumber={formData.houseNumber}
              postcode={formData.postcode}
              plzStatus={plz.status}
              showPostcodeError={showPostcodeError}
              registrationLink={formData.registrationLink}
              signUpQuestion={formData.signUpQuestion}
              onChange={update}
              onNext={handleNext}
              onBack={handleBack}
              isNextEnabled={isNextEnabled()}
            />
          )}
          {step === 3 && (
            <StepDateTime
              startDate={formData.startDate}
              startTime={formData.startTime}
              endDate={formData.endDate}
              endTime={formData.endTime}
              listed={formData.listed}
              onChange={update}
              onBack={handleBack}
              onSubmit={handleSubmit}
              submitLabel={t(
                editingEvent?.active
                  ? "dashboard.calendar.createForm.saveChanges"
                  : "dashboard.calendar.createForm.saveDraft",
              )}
              isSubmitEnabled={isNextEnabled() && !createEvent.isPending && !updateEvent.isPending}
            />
          )}
        </Card>
      </PageContent>
    </PageLayout>
  );
}

const PageContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-32);
  padding: var(--spacing-48) var(--spacing-24) var(--spacing-48);
  width: 100%;
  box-sizing: border-box;
`;

const ProgressBar = styled.div`
  display: flex;
  gap: var(--spacing-8);
  width: 100%;
  max-width: 800px;
`;

const ProgressSegment = styled.div<{ $active: boolean }>`
  flex: 1;
  height: var(--create-event-progress-height);
  border-radius: var(--create-event-progress-border-radius);
  background: ${({ $active }) => ($active ? "var(--color-midnight)" : "var(--color-orchid)")};
  transition: background 0.2s ease;
`;

const Card = styled.div`
  background: var(--color-white);
  border-radius: var(--border-radius-large);
  padding: var(--spacing-32);
  width: 100%;
  max-width: 800px;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-24);
`;

const StateMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-16);
  padding: var(--spacing-32);
  border-radius: var(--border-radius-large);
  background: var(--color-white);
  color: var(--color-midnight);
  text-align: center;
`;
