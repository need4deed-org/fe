import { OpportunityVolunteerStatusType, UserRole } from "need4deed-sdk";

export const OPPORTUNITY_FEEDBACK_MAX_LENGTH = 5000;

const FEEDBACK_MATCH_STATUSES: OpportunityVolunteerStatusType[] = [
  OpportunityVolunteerStatusType.MATCHED,
  OpportunityVolunteerStatusType.ACTIVE,
  OpportunityVolunteerStatusType.PAST,
];

type FeedbackViewer = {
  isStaff: boolean;
  isOpportunityNgo: boolean;
  role?: UserRole;
  myMatchStatus?: OpportunityVolunteerStatusType | null;
};

export function canSeeFeedback({ isStaff, isOpportunityNgo, role, myMatchStatus }: FeedbackViewer): boolean {
  if (isStaff || isOpportunityNgo) return true;
  return role === UserRole.VOLUNTEER && !!myMatchStatus && FEEDBACK_MATCH_STATUSES.includes(myMatchStatus);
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
