import {
  CommentIcon,
  HeartIcon,
  MegaphoneIcon,
  PhotoIcon,
} from "@/components/icons";
import { PostTypeBadge } from "@/components/feed/post-type-badge";
import type { FeedPost } from "@/lib/mock-data";

interface PostCardProps {
  post: FeedPost;
}

export function PostCard({ post }: PostCardProps) {
  const audienceLabel =
    post.audience.kind === "room"
      ? "Para: toda la sala"
      : `Para: familia de ${post.audience.childName}`;

  const authorLabel =
    post.author.kind === "announcement" ? "Anuncio general" : post.author.name;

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
            {post.publishedTime} · publicado por vos
          </div>
        </div>

        <PostTypeBadge type={post.type} />
      </div>

      <div className="mb-[10px] text-[12.5px] text-faint">{audienceLabel}</div>

      <p className="m-0 text-[15.5px] leading-[1.55] text-[#4A4038]">
        {post.body}
      </p>

      {post.photo ? (
        <a
          href="#"
          className="mt-[14px] flex h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]"
        >
          <PhotoIcon />
          <span className="text-[13.5px]">{post.photo.alt}</span>
        </a>
      ) : null}

      <div className="mt-4 flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
        <span className="flex items-center gap-[7px] text-sm font-bold text-coral">
          <HeartIcon />
          {post.likes}
        </span>

        <a
          href="#"
          className="flex items-center gap-[7px] text-sm font-bold text-muted"
        >
          <CommentIcon />
          {post.comments}
        </a>

        <span className="flex-1" />

        <a href="#" className="text-sm font-extrabold text-[#C5503A]">
          Editar
        </a>
      </div>
    </article>
  );
}
