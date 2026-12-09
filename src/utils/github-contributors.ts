export const GITHUB_ORG_URL = "https://github.com/need4deed-org";
export const OPEN_SOURCE_REPOS = ["fe", "be", "sdk"] as const;

const ORG_ACCOUNT = "need4deed";
const ONE_DAY_SECONDS = 86400;

export type Contributor = { login: string; profileUrl: string; name?: string };
export type TeamRole = "devLead" | "coordinator";
export type TeamMember = Contributor & { role: TeamRole };
export type Contributors = { team: TeamMember[]; volunteers: Contributor[] };

const TEAM: { login: string; role: TeamRole; otherAccounts?: string[] }[] = [
  { login: "arturasmckwcz", role: "devLead", otherAccounts: ["arturas-n4d"] },
  { login: "nadavosa", role: "coordinator" },
];
const SZYMON = "szymon-skorupinski";
const LEADING_VOLUNTEERS = [SZYMON, "DarrellRoberts", "aricionur", "Justber79"];
const VOLUNTEERS_WITHOUT_GITHUB: Contributor[] = [
  {
    login: SZYMON,
    name: "Szymon Skorupiński",
    profileUrl: "https://www.linkedin.com/in/szymon-skorupi%C5%84ski/",
  },
];
const NAMED_VOLUNTEERS: Record<string, { name: string; linkedinUrl: string }> = {
  DarrellRoberts: { name: "Darrell Roberts", linkedinUrl: "https://www.linkedin.com/in/d-j-roberts/" },
  aricionur: { name: "Onur Arici", linkedinUrl: "https://www.linkedin.com/in/onur-arici-01451449/" },
  Justber79: { name: "Justyna Bereza", linkedinUrl: "https://www.linkedin.com/in/justynabereza/" },
};
const CONTRIBUTORS_SNAPSHOT = [
  "HansKre",
  "ivannissimrch",
  "jagdishlove",
  "Cy-fox",
  "kiborrdis",
  "lourooo",
  "drndivoje",
  "yi171",
  "Danielpachecou",
  "polomontague",
  "gshiva53",
  "Rubyrubylai",
  "theodore-evans",
  "Masahiro-jobson",
  "bvechiato",
  "dawole94",
  "552020",
  "117Isabell",
  "Ihiechi",
  "muslimalfatih",
  "Rockz-DXebec",
  "sepehrkianian09",
  "damiannogueira",
];
const TEAM_ACCOUNTS = new Set(TEAM.flatMap(({ login, otherAccounts = [] }) => [login, ...otherAccounts]));

type GithubContributor = { login: string; html_url: string; type: string; contributions: number };

async function repoContributors(repo: string): Promise<GithubContributor[]> {
  const response = await fetch(`https://api.github.com/repos/need4deed-org/${repo}/contributors?per_page=100`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: ONE_DAY_SECONDS },
  });
  if (!response.ok) return [];
  return response.json();
}

const profileUrl = (login: string) => `https://github.com/${login}`;

const snapshotContributors = (): GithubContributor[] =>
  [...LEADING_VOLUNTEERS.slice(1), ...CONTRIBUTORS_SNAPSHOT].map((login) => ({
    login,
    html_url: NAMED_VOLUNTEERS[login]?.linkedinUrl ?? profileUrl(login),
    type: "User",
    contributions: 0,
  }));

async function githubContributors(): Promise<GithubContributor[]> {
  try {
    const lists = await Promise.all(OPEN_SOURCE_REPOS.map(repoContributors));
    return lists.flat();
  } catch {
    return [];
  }
}

export async function getContributors(): Promise<Contributors> {
  const team = TEAM.map(({ login, role }) => ({ login, role, profileUrl: profileUrl(login) }));
  const fetched = await githubContributors();
  const contributors = fetched.length ? fetched : snapshotContributors();
  const byLogin = new Map<string, Contributor & { contributions: number }>();
  contributors.forEach(({ login, html_url, type, contributions }) => {
    if (type !== "User" || login === ORG_ACCOUNT || TEAM_ACCOUNTS.has(login)) return;
    const total = (byLogin.get(login)?.contributions ?? 0) + contributions;
    byLogin.set(login, { login, profileUrl: html_url, contributions: total });
  });
  VOLUNTEERS_WITHOUT_GITHUB.forEach((volunteer) => byLogin.set(volunteer.login, { ...volunteer, contributions: 0 }));
  const rank = (login: string) => {
    const leading = LEADING_VOLUNTEERS.indexOf(login);
    return leading === -1 ? LEADING_VOLUNTEERS.length : leading;
  };
  const volunteers = Array.from(byLogin.values())
    .sort((a, b) => rank(a.login) - rank(b.login) || b.contributions - a.contributions)
    .map(({ login, name, profileUrl }) => ({ login, name: name ?? NAMED_VOLUNTEERS[login]?.name, profileUrl }));
  return { team, volunteers };
}
