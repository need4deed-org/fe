export const GITHUB_ORG_URL = "https://github.com/need4deed-org";
export const OPEN_SOURCE_REPOS = ["fe", "be", "sdk"] as const;

const ORG_ACCOUNT = "need4deed";
const ONE_DAY_SECONDS = 86400;

export type Contributor = { login: string; profileUrl: string };

type GithubContributor = { login: string; html_url: string; type: string };

async function repoContributors(repo: string): Promise<GithubContributor[]> {
  const response = await fetch(`https://api.github.com/repos/need4deed-org/${repo}/contributors?per_page=100`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: ONE_DAY_SECONDS },
  });
  if (!response.ok) return [];
  return response.json();
}

export async function getContributors(): Promise<Contributor[]> {
  try {
    const lists = await Promise.all(OPEN_SOURCE_REPOS.map(repoContributors));
    const byLogin = new Map<string, Contributor>();
    lists.flat().forEach(({ login, html_url, type }) => {
      if (type !== "User" || login === ORG_ACCOUNT) return;
      byLogin.set(login.toLowerCase(), { login, profileUrl: html_url });
    });
    return [...byLogin.values()].sort((a, b) => a.login.localeCompare(b.login, undefined, { sensitivity: "base" }));
  } catch {
    return [];
  }
}
