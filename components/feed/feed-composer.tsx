"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CameraIcon } from "@/components/icons";
import { NewPostModal } from "@/components/home/NewPostModal";
import type { NewPostSelection } from "@/components/home/NewPostModal";
import { createPost } from "@/app/feed/actions";
import type { DbPostType } from "@/app/feed/actions";
import { removePostPhotos, uploadPostPhotos } from "@/lib/storage/post-photos";
import type { Child, StaffUser } from "@/lib/mock-data";

interface FeedComposerProps {
  currentUser: StaffUser;
  kids: Child[];
  rooms: Array<{ id: string; name: string }>;
}

export function FeedComposer({ currentUser, kids, rooms }: FeedComposerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Sidebar CTA links here with ?new=1: start open on first render, then
  // clean the URL so a refresh does not reopen the modal.
  const [open, setOpen] = useState(() => searchParams.get("new") === "1");

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      window.history.replaceState({}, "", "/");
    }
  }, [searchParams]);

  async function handlePublish(selection: NewPostSelection) {
    const photoPaths = await uploadPostPhotos(selection.photoFiles);
    try {
      const result = await createPost({
        type: selection.type as DbPostType,
        body: selection.body,
        childIds: selection.childIds,
        roomId: selection.roomId,
        photoPaths,
      });
      if (!result.ok) throw new Error(result.error);
    } catch (error) {
      // Rollback: the server already removed any post row; drop the uploads.
      await removePostPhotos(photoPaths);
      throw error;
    }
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
        rooms={rooms}
        onClose={() => setOpen(false)}
        onPublish={handlePublish}
      />
    </>
  );
}
