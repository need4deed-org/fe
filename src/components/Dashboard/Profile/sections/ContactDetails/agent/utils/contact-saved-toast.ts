import type { ApiAgentContactGet } from "need4deed-sdk";

export type ContactSavedResponse = {
  message?: string;
  data?: Pick<ApiAgentContactGet, "linkedExistingUser" | "person">;
};

export type ContactSavedToast = {
  kind: "success" | "info";
  key: string;
  params?: Record<string, string>;
};

const PREFIX = "dashboard.agentProfile.contactDetails";

export function contactSavedToast(response: ContactSavedResponse | undefined, isEdit: boolean): ContactSavedToast {
  const contact = response?.data;
  if (!contact?.linkedExistingUser) {
    return { kind: "success", key: isEdit ? `${PREFIX}.editContact.success` : `${PREFIX}.addContact.success` };
  }
  const name = [contact.person?.firstName, contact.person?.lastName].filter(Boolean).join(" ");
  return name
    ? { kind: "info", key: `${PREFIX}.linkedExistingUser.named`, params: { name } }
    : { kind: "info", key: `${PREFIX}.linkedExistingUser.unnamed` };
}
