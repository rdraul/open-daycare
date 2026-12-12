import type { PostType } from "@/lib/mock-data";

interface PostTypeBadgeProps {
  type: PostType;
}

const badgeStyles = {
  meal: {
    label: "COMIDA",
    badge: "bg-[#F6E7C8]",
    dot: "bg-[#9A7B1E]",
    text: "text-[#9A7B1E]",
  },
  nap: {
    label: "SIESTA",
    badge: "bg-[#E7DCF6]",
    dot: "bg-[#7B5FC0]",
    text: "text-[#7B5FC0]",
  },
  photo: {
    label: "FOTO",
    badge: "bg-[#FBD8CC]",
    dot: "bg-[#D9684A]",
    text: "text-[#D9684A]",
  },
  achievement: {
    label: "LOGRO",
    badge: "bg-[#CFEBD8]",
    dot: "bg-[#3E9B6C]",
    text: "text-[#3E9B6C]",
  },
  activity: {
    label: "ACTIVIDAD",
    badge: "bg-[#C7E7F1]",
    dot: "bg-[#2E89A6]",
    text: "text-[#2E89A6]",
  },
  announcement: {
    label: "ANUNCIO",
    badge: "bg-[#CCD8F4]",
    dot: "bg-[#4E72C8]",
    text: "text-[#4E72C8]",
  },
} satisfies Record<PostType, Record<string, string>>;

export function PostTypeBadge({ type }: PostTypeBadgeProps) {
  const style = badgeStyles[type];

  return (
    <div
      className={`flex flex-none items-center gap-[7px] rounded-full px-3 py-1.5 ${style.badge}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
      <span
        className={`text-xs font-extrabold tracking-[0.5px] ${style.text}`}
      >
        {style.label}
      </span>
    </div>
  );
}
