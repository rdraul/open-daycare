"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CameraIcon } from "@/components/icons";
import { NewPostModal } from "@/components/home/NewPostModal";
import type { NewPostSelection } from "@/components/home/NewPostModal";
import { createPost } from "@/app/feed/actions";
import type { DbPostType } from "@/app/feed/actions";
import type { Child, StaffUser } from "@/lib/mock-data";

interface FeedComposerProps {
  currentUser: StaffUser;
  kids: Child[];
}

export function FeedComposer({ currentUser, kids }: FeedComposerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handlePublish(selection: NewPostSelection) {
    const result = await createPost({
      type: selection.type as DbPostType,
      body: selection.body,
      childIds: selection.childIds,
    });
    if (!result.ok) throw new Error(result.error);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-6 flex w-full items-center gap-[14px] rounded-[18px] border border-line bg-surface px-[18px] py-[14px] text-left shadow-[0_4px_14px_-10px_rgba(120,90,60,0.4)]"
      >
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white">
          {currentUser.initials}
        </span>
        <span className="flex-1 text-[15px] text-faint">Compartí un momento…</span>
        <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-coral-soft text-coral">
          <CameraIcon />
        </span>
      </button>

      <NewPostModal
        open={open}
        kids={kids}
        onClose={() => setOpen(false)}
        onPublish={handlePublish}
      />
    </>
  );
}
