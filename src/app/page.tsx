import { Suspense } from "react";
import { HomeFeed } from "@/components/HomeFeed";
import { getPublishedArticles } from "@/lib/articles";
import { getLiveMatches } from "@/lib/matches";
import { getLiveReels } from "@/lib/reels";
import { getLiveStandings } from "@/lib/standings";
import { getLiveTransfers } from "@/lib/transfers";

async function LiveHomeFeed() {
  const [{ articles }, matches, standingsGroups, transfers, reels] =
    await Promise.all([
      getPublishedArticles(),
      getLiveMatches(),
      getLiveStandings(),
      getLiveTransfers(),
      getLiveReels(),
    ]);
  return (
    <HomeFeed
      articles={articles}
      matches={matches}
      standingsGroups={standingsGroups}
      transfers={transfers}
      reels={reels}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFeed matches={[]} />}>
      <LiveHomeFeed />
    </Suspense>
  );
}
