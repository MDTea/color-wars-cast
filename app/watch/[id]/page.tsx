import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { Comments } from "@/components/comments";
import { Replay } from "@/components/replay";

/** The comment section for this game, found from the page's id. */
async function GameComments({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Comments gameId={id} />;
}

export default function WatchPage({ params }: PageProps<"/watch/[id]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← All games
        </Link>
        <Suspense
          fallback={
            <p className="text-muted-foreground">Loading the replay…</p>
          }
        >
          <Replay params={params} />
        </Suspense>
        <Suspense fallback={null}>
          <GameComments params={params} />
        </Suspense>
      </main>
    </>
  );
}
