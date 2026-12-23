import { Suspense } from "react";
import { HomeFeed } from "@/components/HomeFeed";
import { getPublishedArticles } from "@/lib/articles";
import { getLiveMatches } from "@/lib/matches";
import { getActivePoll } from "@/lib/polls";
import { getLiveReels } from "@/lib/reels";
import { getLiveScorers } from "@/lib/scorers";
import { getLiveStandings } from "@/lib/standings";
import { getLiveTransfers } from "@/lib/transfers";

async function LiveHomeFeed() {
  const [
    { articles },
    matches,
    standingsGroups,
    transfers,
    reels,
    scorerGroups,
    activePoll,
  ] = await Promise.all([
    getPublishedArticles(),
    getLiveMatches(),
    getLiveStandings(),
    getLiveTransfers(),
    getLiveReels(),
    getLiveScorers(),
    getActivePoll(),
  ]);
  return (
    <HomeFeed
      articles={articles}
      matches={matches}
      standingsGroups={standingsGroups}
      transfers={transfers}
      reels={reels}
      scorerGroups={scorerGroups}
      activePoll={activePoll}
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
