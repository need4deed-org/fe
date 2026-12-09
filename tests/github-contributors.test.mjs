import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { getContributors } = loadModule("src/utils/github-contributors.ts");

const withFetch = async (fetch, run) => {
  const original = globalThis.fetch;
  globalThis.fetch = fetch;
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
};

test("GitHub unreachable: volunteers come from the snapshot, leading volunteers first", () =>
  withFetch(
    async () => {
      throw new Error("offline");
    },
    async () => {
      const { volunteers } = await getContributors();
      assert.deepEqual(
        volunteers.slice(0, 4).map(({ login }) => login),
        ["szymon-skorupinski", "DarrellRoberts", "aricionur", "Justber79"],
      );
      assert.ok(volunteers.some(({ login }) => login === "dawole94"));
      assert.deepEqual(volunteers[1], {
        login: "DarrellRoberts",
        name: "Darrell Roberts",
        profileUrl: "https://www.linkedin.com/in/d-j-roberts/",
      });
    },
  ));

test("GitHub error response: volunteers come from the snapshot", () =>
  withFetch(
    async () => ({ ok: false }),
    async () => {
      const { volunteers } = await getContributors();
      assert.ok(volunteers.length > 20);
    },
  ));

test("GitHub answering: named volunteers link to GitHub", () =>
  withFetch(
    async () => ({
      ok: true,
      json: async () => [
        { login: "DarrellRoberts", html_url: "https://github.com/DarrellRoberts", type: "User", contributions: 5 },
      ],
    }),
    async () => {
      const { volunteers } = await getContributors();
      assert.deepEqual(volunteers[1], {
        login: "DarrellRoberts",
        name: "Darrell Roberts",
        profileUrl: "https://github.com/DarrellRoberts",
      });
    },
  ));
