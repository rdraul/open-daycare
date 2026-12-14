"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CommentIcon,
  HeartIcon,
  MegaphoneIcon,
  PhotoIcon,
} from "@/components/icons";
import { PostTypeBadge } from "@/components/feed/post-type-badge";
import { addComment, deletePost, getComments, toggleReaction, updatePost } from "@/app/feed/actions";
import type { DbPostType, PostCommentView } from "@/app/feed/actions";
import { NewPostModal } from "@/components/home/NewPostModal";
import type { NewPostSelection } from "@/components/home/NewPostModal";
import { removePostPhotos, uploadPostPhotos } from "@/lib/storage/post-photos";
import type { Child, FeedPost } from "@/lib/mock-data";

interface PostCardProps {
  post: FeedPost;
  currentUserId?: string;
  kids?: Child[];
  rooms?: Array<{ id: string; name: string }>;
}

export function PostCard({ post, currentUserId, kids = [], rooms = [] }: PostCardProps) {
  const router = useRouter();
  const isAuthor = Boolean(currentUserId && post.authorId === currentUserId);
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const [reacted, setReacted] = useState(post.reactedByMe ?? false);
  const [reactionBusy, setReactionBusy] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<PostCommentView[] | null>(null);
  const [commentsCount, setCommentsCount] = useState(post.comments);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);

  const audienceLabel =
    post.audience.kind === "room"
      ? "Para: toda la sala"
      : `Para: familia de ${post.audience.childName}`;

  const authorLabel =
    post.author.kind === "announcement" ? "Anuncio general" : post.author.name;

  async function handleToggleReaction() {
    if (reactionBusy) return;
    const previousReacted = reacted;
    const previousLikes = likes;
    setReactionBusy(true);
    setReacted(!previousReacted);
    setLikes(previousLikes + (previousReacted ? -1 : 1));

    const result = await toggleReaction(post.id);
    setReactionBusy(false);
    if (!result.ok) {
      setReacted(previousReacted);
      setLikes(previousLikes);
      return;
    }
    setReacted(result.reacted);
    setLikes(result.likes);
  }

  async function handleToggleComments() {
    const nextShow = !showComments;
    setShowComments(nextShow);
    if (nextShow && comments === null) {
      const fetched = await getComments(post.id);
      setComments(fetched);
      setCommentsCount(fetched.length);
    }
  }

  async function handleEditPublish(selection: NewPostSelection) {
    const newPhotoPaths = await uploadPostPhotos(selection.photoFiles);
    try {
      const result = await updatePost(post.id, {
        type: selection.type as DbPostType,
        body: selection.body,
        childIds: selection.childIds,
        roomId: selection.roomId,
        photoPaths: newPhotoPaths,
        keepPhotoIds: selection.keepPhotoIds,
      });
      if (!result.ok) throw new Error(result.error);
    } catch (error) {
      await removePostPhotos(newPhotoPaths);
      throw error;
    }
    await removePostPhotos(selection.removedPhotoPaths);
    router.refresh();
  }

  async function handleDelete() {
    if (!window.confirm("¿Borrar esta publicación? No se puede deshacer.")) return;
    setDeleting(true);
    const result = await deletePost(post.id);
    if (!result.ok) {
      setDeleting(false);
      window.alert(result.error);
      return;
    }
    await removePostPhotos(result.photoPaths ?? []);
    router.refresh();
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    const body = commentDraft.trim();
    if (!body || commentBusy) return;
    setCommentBusy(true);
    const result = await addComment(post.id, body);
    setCommentBusy(false);
    if (!result.ok) return;
    setComments((prev) => [...(prev ?? []), result.comment]);
    setCommentsCount((prev) => prev + 1);
    setCommentDraft("");
  }

  return (
    <article className="rounded-[20px] border border-line bg-surface px-[22px] py-5 shadow-[0_4px_16px_-12px_rgba(120,90,60,0.5)]">
      <div className="mb-[14px] flex items-center gap-3">
        {post.author.kind === "child" ? (
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#A9D9E8] font-display text-[17px] font-semibold text-[#1F7A93]">
            {post.author.initials}
          </div>
        ) : (
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#CCD8F4] text-[#4E72C8]">
            <MegaphoneIcon />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="font-display text-[16.5px] font-semibold text-ink">
            {authorLabel}
          </div>
          <div className="text-[12.5px] text-faint">
            {post.publishedTime}
            {isAuthor && " · publicado por vos"}
          </div>
        </div>

        <PostTypeBadge type={post.type} />
      </div>

      <div className="mb-[10px] text-[12.5px] text-faint">{audienceLabel}</div>

      <p className="m-0 text-[15.5px] leading-[1.55] text-[#4A4038]">{post.body}</p>

      {post.photos && post.photos.length > 0 ? (
        <div
          className={`mt-[14px] grid gap-[8px] ${
            post.photos.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {post.photos.map((photo) =>
            photo.url ? (
              <a
                key={photo.id}
                href={photo.url}
                target="_blank"
                rel="noreferrer"
                className="relative block h-[200px] overflow-hidden rounded-2xl"
              >
                <Image
                  fill
                  src={photo.url}
                  alt={photo.alt}
                  sizes="(max-width: 880px) 100vw, 880px"
                  className="object-cover"
                />
              </a>
            ) : (
              <div
                key={photo.id}
                className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]"
              >
                <PhotoIcon />
                <span className="text-[13.5px]">{photo.alt}</span>
              </div>
            ),
          )}
        </div>
      ) : post.photo ? (
        <a
          href="#"
          className="mt-[14px] flex h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]"
        >
          <PhotoIcon />
          <span className="text-[13.5px]">{post.photo.alt}</span>
        </a>
      ) : null}

      <div className="mt-4 flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
        <button
          type="button"
          onClick={() => void handleToggleReaction()}
          disabled={reactionBusy}
          aria-pressed={reacted}
          className={`flex items-center gap-[7px] text-sm font-bold disabled:opacity-60 ${
            reacted ? "text-coral-strong" : "text-coral"
          }`}
        >
          <HeartIcon className={reacted ? "fill-current" : undefined} />
          {likes}
        </button>

        <button
          type="button"
          onClick={() => void handleToggleComments()}
          aria-expanded={showComments}
          className="flex items-center gap-[7px] text-sm font-bold text-muted"
        >
          <CommentIcon />
          {commentsCount}
        </button>

        <span className="flex-1" />

        {isAuthor && (
          <>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="text-sm font-extrabold text-[#C5503A] hover:underline"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => void handleDelete()}
              disabled={deleting}
              className="text-sm font-extrabold text-red-600 hover:underline disabled:opacity-50"
            >
              {deleting ? "Borrando…" : "Borrar"}
            </button>
          </>
        )}
      </div>

      {isAuthor && (
        <NewPostModal
          open={editOpen}
          kids={kids}
          rooms={rooms}
          initial={{
            type: post.type,
            body: post.body,
            childIds: post.childIds ?? [],
            roomId: post.roomId ?? null,
            existingPhotos: post.photos ?? [],
          }}
          onClose={() => setEditOpen(false)}
          onPublish={handleEditPublish}
        />
      )}

      {showComments && (
        <div className="mt-[14px] border-t border-[#F0E6D8] pt-[14px]">
          {comments === null ? (
            <p className="text-[13px] text-faint m-0">Cargando comentarios…</p>
          ) : comments.length === 0 ? (
            <p className="text-[13px] text-faint m-0">Todavía no hay comentarios.</p>
          ) : (
            <ul className="m-0 flex flex-col gap-[10px] p-0 list-none">
              {comments.map((comment) => (
                <li key={comment.id} className="text-[13.5px]">
                  <span className="font-extrabold text-ink">{comment.authorName}</span>{" "}
                  <span className="text-faint">· {comment.createdAtLabel}</span>
                  <span className="block text-[#4A4038]">{comment.body}</span>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={(e) => void handleAddComment(e)} className="mt-[12px] flex gap-[8px]">
            <input
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder="Escribí un comentario…"
              maxLength={500}
              className="flex-1 rounded-[12px] border border-line bg-white px-[12px] py-[9px] text-[13.5px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
            />
            <button
              type="submit"
              disabled={commentBusy || !commentDraft.trim()}
              className="rounded-[12px] bg-ink px-[14px] py-[9px] text-[13px] font-extrabold text-white disabled:opacity-50"
            >
              {commentBusy ? "…" : "Enviar"}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
