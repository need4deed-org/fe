import { OpportunityVolunteerStatusType, UserRole } from "need4deed-sdk";

export const OPPORTUNITY_FEEDBACK_MAX_LENGTH = 5000;

type FeedbackViewer = {
  isStaff: boolean;
  role?: UserRole;
  myMatchStatus?: OpportunityVolunteerStatusType | null;
};

export function shouldLoadFeedback({ isStaff, role, myMatchStatus }: FeedbackViewer): boolean {
  if (isStaff || role === UserRole.AGENT) return true;
  return role === UserRole.VOLUNTEER && !!myMatchStatus;
}

export function isEdited({ createdAt, updatedAt }: { createdAt: Date | string; updatedAt: Date | string }): boolean {
  return new Date(updatedAt).getTime() - new Date(createdAt).getTime() > 1000;
}

export function feedbackRoleLabelKey(role: UserRole): string {
  switch (role) {
    case UserRole.VOLUNTEER:
      return "dashboard.opportunityFeedback.roles.volunteer";
    case UserRole.AGENT:
      return "dashboard.opportunityFeedback.roles.ngo";
    default:
      return "dashboard.opportunityFeedback.roles.need4deed";
  }
}
