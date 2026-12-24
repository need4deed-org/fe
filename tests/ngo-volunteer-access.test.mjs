import assert from "node:assert/strict";
import test from "node:test";
import { AgentEngagementStatusType, UserRole } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const {
  activeAgentIdsOf,
  resolveVolunteerProfileAccess,
  formatVolunteerDisplayName,
  canModifyVolunteerCommunication,
  canModifyComment,
} = loadModule("src/utils/ngo-volunteer-access.ts");
const { getColumns, getDocumentTableLayout } = loadModule(
  "src/components/Dashboard/Profile/sections/VolunteerProfileDocument/utils.ts",
);

test("activeAgentIdsOf keeps only loaded non-inactive NGOs", () => {
  assert.deepEqual(
    activeAgentIdsOf(
      [1, 2, 3],
      [
        { id: 1, statusEngagement: AgentEngagementStatusType.ACTIVE },
        { id: 2, statusEngagement: AgentEngagementStatusType.INACTIVE },
        { id: 3, statusEngagement: AgentEngagementStatusType.NEW },
      ],
    ),
    [1, 3],
  );
  assert.deepEqual(
    activeAgentIdsOf([1, 2, 3], [undefined, { id: 2, statusEngagement: AgentEngagementStatusType.INACTIVE }]),
    [],
  );
  assert.deepEqual(
    activeAgentIdsOf([1, 2], [undefined, { id: 2, statusEngagement: AgentEngagementStatusType.ACTIVE }]),
    [2],
  );
});

test("resolveVolunteerProfileAccess grants full editing and management rights to own active NGO", () => {
  assert.deepEqual(
    resolveVolunteerProfileAccess({
      isAuthorized: false,
      isOwnProfile: false,
      isAgent: true,
      isAgentAccessLoading: false,
      ownsVolunteer: true,
      isMatchedToOwnOpportunity: false,
    }),
    {
      canSeeFullProfile: true,
      canEditProfile: true,
      canManageVolunteer: true,
      canViewDocumentFiles: true,
    },
  );
});

test("resolveVolunteerProfileAccess grants read-only full profile and file access to matched active NGO", () => {
  assert.deepEqual(
    resolveVolunteerProfileAccess({
      isAuthorized: false,
      isOwnProfile: false,
      isAgent: true,
      isAgentAccessLoading: false,
      ownsVolunteer: false,
      isMatchedToOwnOpportunity: true,
    }),
    {
      canSeeFullProfile: true,
      canEditProfile: false,
      canManageVolunteer: false,
      canViewDocumentFiles: true,
    },
  );
});

test("resolveVolunteerProfileAccess keeps unmatched, pending-only, or loading NGOs restricted", () => {
  for (const input of [
    {
      isAuthorized: false,
      isOwnProfile: false,
      isAgent: true,
      isAgentAccessLoading: false,
      ownsVolunteer: false,
      isMatchedToOwnOpportunity: false,
    },
    {
      isAuthorized: false,
      isOwnProfile: false,
      isAgent: true,
      isAgentAccessLoading: true,
      ownsVolunteer: true,
      isMatchedToOwnOpportunity: true,
    },
  ]) {
    assert.deepEqual(resolveVolunteerProfileAccess(input), {
      canSeeFullProfile: false,
      canEditProfile: false,
      canManageVolunteer: false,
      canViewDocumentFiles: false,
    });
  }
});

test("resolveVolunteerProfileAccess preserves staff and volunteer-self access", () => {
  assert.deepEqual(
    resolveVolunteerProfileAccess({
      isAuthorized: true,
      isOwnProfile: false,
      isAgent: false,
      isAgentAccessLoading: false,
      ownsVolunteer: false,
      isMatchedToOwnOpportunity: false,
    }),
    {
      canSeeFullProfile: true,
      canEditProfile: true,
      canManageVolunteer: true,
      canViewDocumentFiles: true,
    },
  );

  assert.deepEqual(
    resolveVolunteerProfileAccess({
      isAuthorized: false,
      isOwnProfile: true,
      isAgent: false,
      isAgentAccessLoading: false,
      ownsVolunteer: false,
      isMatchedToOwnOpportunity: false,
    }),
    {
      canSeeFullProfile: true,
      canEditProfile: true,
      canManageVolunteer: false,
      canViewDocumentFiles: false,
    },
  );
});

test("formatVolunteerDisplayName hides masked or disallowed surnames", () => {
  assert.equal(formatVolunteerDisplayName({ firstName: "Anna", lastName: "Schmidt" }, true), "Anna Schmidt");
  assert.equal(formatVolunteerDisplayName({ firstName: "Anna", lastName: "Schmidt" }, false), "Anna");
  assert.equal(formatVolunteerDisplayName({ firstName: "Anna", lastName: "s***" }, true), "Anna");
  assert.equal(formatVolunteerDisplayName({ firstName: "Anna", lastName: null }, true), "Anna");
});

test("canModifyVolunteerCommunication restricts NGOs strictly to their own authored entries", () => {
  const agent = { id: 10, role: UserRole.AGENT };
  const coordinator = { id: 20, role: UserRole.COORDINATOR };
  const admin = { id: 30, role: UserRole.ADMIN };

  assert.equal(canModifyVolunteerCommunication({ userId: 10 }, agent), true);
  assert.equal(canModifyVolunteerCommunication({ userId: 99 }, agent), false);
  assert.equal(canModifyVolunteerCommunication({ userId: null }, agent), false);
  assert.equal(canModifyVolunteerCommunication({ userId: undefined }, agent), false);

  assert.equal(canModifyVolunteerCommunication({ userId: null }, coordinator), true);
  assert.equal(canModifyVolunteerCommunication({ userId: 20 }, coordinator), true);
  assert.equal(canModifyVolunteerCommunication({ userId: 99 }, coordinator), false);
  assert.equal(canModifyVolunteerCommunication({ userId: 99 }, admin), true);
  assert.equal(canModifyVolunteerCommunication({ userId: 10 }, null), false);
});

test("canModifyComment restricts non-staff users to their own authored comments", () => {
  const agent = { role: UserRole.AGENT, fullName: "Ada Lovelace" };
  const namelessAgent = { role: UserRole.AGENT, fullName: "   " };
  const coordinator = { role: UserRole.COORDINATOR, fullName: "Grace Hopper" };
  const admin = { role: UserRole.ADMIN, fullName: "Alan Turing" };

  assert.equal(canModifyComment({ authorName: "Ada Lovelace" }, agent), true);
  assert.equal(canModifyComment({ authorName: "Teammate Name" }, agent), false);
  assert.equal(canModifyComment({ authorName: "Unknown Author" }, namelessAgent), false);
  assert.equal(canModifyComment({ authorName: "" }, namelessAgent), false);
  assert.equal(canModifyComment({ authorName: "Teammate Name" }, coordinator), true);
  assert.equal(canModifyComment({ authorName: "Teammate Name" }, admin), true);
  assert.equal(canModifyComment({ authorName: "Ada Lovelace" }, null), false);
});

test("document table columns and layout match volunteer-self, matched NGO, and manager capabilities", () => {
  const t = (key) => key;

  assert.deepEqual(
    getColumns({ canViewFiles: false, canManageDocuments: false }, t).map((c) => c.id),
    ["type", "received"],
  );
  assert.equal(getDocumentTableLayout({ canViewFiles: false, canManageDocuments: false }).minWidth, "250px");

  assert.deepEqual(
    getColumns({ canViewFiles: true, canManageDocuments: false }, t).map((c) => c.id),
    ["type", "received", "status", "updatedOn", "preview", "download"],
  );
  assert.equal(getDocumentTableLayout({ canViewFiles: true, canManageDocuments: false }).minWidth, "606px");

  assert.deepEqual(
    getColumns({ canViewFiles: true, canManageDocuments: true }, t).map((c) => c.id),
    ["type", "received", "status", "updatedOn", "upload", "preview", "download", "delete"],
  );
  assert.equal(getDocumentTableLayout({ canViewFiles: true, canManageDocuments: true }).minWidth, "702px");
});
