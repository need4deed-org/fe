import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { managedGroups, groupMembersByAgent, memberName, canManageMember, MANAGEABLE_ROLES } = loadModule(
  "src/utils/group-membership.ts",
);

const member = (id, agentId, agentTitle, firstName, lastName, personId = id) => ({
  id,
  agentId,
  agentTitle,
  person: { id: personId, firstName, lastName, email: `${firstName}@example.org` },
  role: "social-worker",
  status: "active",
});

test("only groups the user manages", () => {
  const user = {
    groupMemberships: [
      { groupId: 1, groupTitle: "A", isManager: true, agentIds: [1] },
      { groupId: 2, groupTitle: "B", isManager: false, agentIds: [2] },
    ],
  };
  assert.deepEqual(
    managedGroups(user).map(({ groupId }) => groupId),
    [1],
  );
  assert.deepEqual(managedGroups(undefined), []);
  assert.deepEqual(managedGroups({}), []);
});

test("members per NGO, NGOs and members sorted, empty NGOs kept", () => {
  const memberships = [
    member(1, 10, "Zeta", "Ute", "B"),
    member(2, 10, "Zeta", "Anna", "C"),
    member(3, 11, "Alpha", "Bo", "D"),
  ];
  const grouped = groupMembersByAgent([10, 11, 12], memberships, (id) => (id === 12 ? "Mitte" : undefined));
  assert.deepEqual(
    grouped.map(({ agentId, agentTitle, members }) => [agentId, agentTitle, members.map(({ id }) => id)]),
    [
      [11, "Alpha", [3]],
      [12, "Mitte", []],
      [10, "Zeta", [2, 1]],
    ],
  );
  assert.equal(groupMembersByAgent([13], [], () => undefined)[0].agentTitle, "13");
});

test("a member's name falls back to the email", () => {
  assert.equal(memberName(member(1, 1, "A", "Ute", "Berg")), "Ute Berg");
  assert.equal(memberName({ person: { email: "x@example.org" } }), "x@example.org");
});

test("managers can't act on their own or another manager's membership", () => {
  assert.equal(canManageMember(member(1, 1, "A", "Ute", "B", 5), 5), false);
  assert.equal(canManageMember(member(1, 1, "A", "Ute", "B", 6), 5), true);
  assert.equal(canManageMember({ ...member(1, 1, "A", "Ute", "B", 6), role: "manager" }, 5), false);
  assert.equal(MANAGEABLE_ROLES.includes("manager"), false);
});
