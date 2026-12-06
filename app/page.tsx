"use client";

import { useState } from "react";
import { FeedComposer } from "@/components/feed/feed-composer";
import { FeedHeader } from "@/components/feed/feed-header";
import { PostCard } from "@/components/feed/post-card";
import { AppShell } from "@/components/layout/app-shell";
import { NewPostModal } from "@/components/home/NewPostModal";
import { feedPageData } from "@/lib/mock-data";

export default function Home() {
  const [showNewPost, setShowNewPost] = useState(false);

  return (
    <>
      <AppShell
        roomShortName={feedPageData.roomShortName}
        currentUser={feedPageData.currentUser}
        onOpenNewPost={() => setShowNewPost(true)}
      >
        <div className="mx-auto w-full max-w-[760px] px-4 pt-[34px] pb-20 sm:px-10">
          <FeedHeader
            roomName={feedPageData.roomName}
            childrenCount={feedPageData.childrenCount}
            dateLabel={feedPageData.dateLabel}
            currentUser={feedPageData.currentUser}
          />

          <FeedComposer currentUser={feedPageData.currentUser} />

          <div className="mb-[14px] flex items-center gap-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              PUBLICADO HOY
            </span>
            <span className="h-px flex-1 bg-[#E7DAC8]" />
          </div>

          <div className="flex flex-col gap-4">
            {feedPageData.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </AppShell>
      <NewPostModal
        open={showNewPost}
        onClose={() => setShowNewPost(false)}
        onPublish={() => setShowNewPost(false)}
      />
    </>
  );
}