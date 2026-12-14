import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { FeedComposer } from "@/components/feed/feed-composer";
import { FeedHeader } from "@/components/feed/feed-header";
import { PostCard } from "@/components/feed/post-card";
import { getFeedData } from "@/lib/data/feed";

// Session- and clock-dependent: render blocking at request time (Next 16).
export const instant = false;

// Feed home with real posts visible to the signed-in user under RLS
// (staff: own daycare; parents: children-tagged + room/general announcements).
export default async function HomePage() {
  const data = await getFeedData();

  if (!data) {
    return (
      <AppShell roomShortName="Soles">
        <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
          <p className="text-[14.5px] text-muted">
            Iniciá sesión con una cuenta vinculada a una guardería para ver el feed.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell roomShortName={data.roomShortName}>
      <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
        <FeedHeader
          roomName={data.daycareName}
          childrenCount={data.childrenCount}
          dateLabel={data.dateLabel}
          currentUser={data.currentUser}
        />
        {data.isStaff && (
          <Suspense fallback={null}>
            <FeedComposer
              currentUser={data.currentUser}
              kids={data.postableChildren}
              rooms={data.rooms}
            />
          </Suspense>
        )}

        {data.posts.length === 0 ? (
          <p className="rounded-[20px] border border-line bg-surface px-[22px] py-5 text-[14.5px] text-muted">
            Todavía no hay publicaciones. Cuando el equipo comparta un momento, va a aparecer acá.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {data.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={data.isStaff ? data.context.userId : undefined}
                kids={data.isStaff ? data.postableChildren : []}
                rooms={data.rooms}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
