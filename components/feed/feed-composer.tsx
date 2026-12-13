"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CameraIcon } from "@/components/icons";
import { NewPostModal } from "@/components/home/NewPostModal";
import type { NewPostSelection } from "@/components/home/NewPostModal";
import { createPost } from "@/app/feed/actions";
import type { DbPostType } from "@/app/feed/actions";
import { createClient } from "@/utils/supabase/client";
import type { Child, StaffUser } from "@/lib/mock-data";

interface FeedComposerProps {
  currentUser: StaffUser;
  kids: Child[];
}

export function FeedComposer({ currentUser, kids }: FeedComposerProps) {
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
    const photoPaths: string[] = [];
    if (selection.photoFiles.length > 0) {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Iniciá sesión para publicar fotos");
      for (const file of selection.photoFiles) {
        const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from("post-photos")
          .upload(path, file, { contentType: file.type || undefined });
        if (uploadError) {
          throw new Error(`No se pudo subir la foto "${file.name}": ${uploadError.message}`);
        }
        // Store the storage path, not a public URL: the bucket is private
        // and the feed renders short-lived signed URLs from this path.
        photoPaths.push(path);
      }
    }

    const result = await createPost({
      type: selection.type as DbPostType,
      body: selection.body,
      childIds: selection.childIds,
      photoPaths,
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
