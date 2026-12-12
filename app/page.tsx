import { AppShell } from "@/components/layout/app-shell";
import { FeedComposer } from "@/components/feed/feed-composer";
import { FeedHeader } from "@/components/feed/feed-header";
import { PostCard } from "@/components/feed/post-card";
import { feedPageData } from "@/lib/mock-data";

// Feed home (spec 01). Still mock-backed: the posts tables now exist in
// Supabase (spec DB 06), switching this page to real queries is a follow-up.
export default function HomePage() {
  return (
    <AppShell roomShortName={feedPageData.roomShortName}>
      <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
        <FeedHeader
          roomName={feedPageData.roomName}
          childrenCount={feedPageData.childrenCount}
          dateLabel={feedPageData.dateLabel}
          currentUser={feedPageData.currentUser}
        />
        <FeedComposer currentUser={feedPageData.currentUser} />
        <div className="flex flex-col gap-4">
          {feedPageData.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
