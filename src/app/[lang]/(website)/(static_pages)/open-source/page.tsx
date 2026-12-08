import OpenSource from "@/components/Static/OpenSource";
import { getContributors } from "@/utils/github-contributors";

export const revalidate = 86400;

export default async function OpenSourcePage() {
  return <OpenSource contributors={await getContributors()} />;
}
