import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import type { Child } from "@/lib/mock-data";

interface KidCardProps {
  child: Child;
}

export function KidCard({ child }: KidCardProps) {
  const hasBadge = !!child.badgeLabel;

  const subtitle =
    child.parentsLinked === null
      ? `${child.age} años · sin padres vinculados`
      : `${child.age} años · ${child.parentsLinked} padre${child.parentsLinked !== 1 ? "es" : ""} vinculado${child.parentsLinked !== 1 ? "s" : ""}`;

  return (
    <Link
      href={`/kids-profile?id=${child.id}`}
      className="kid flex items-center gap-[14px] min-w-0 rounded-[18px] border border-line bg-surface p-[16px] shadow-[0_4px_14px_-12px_rgba(120,90,60,0.5)] transition-[0.15s] hover:border-[#F2A78E] hover:-translate-y-[2px]"
    >
      <div
        className="flex h-[48px] w-[48px] flex-none items-center justify-center rounded-full font-display text-[19px] font-semibold"
        style={{
          backgroundColor: child.avatarBg,
          color: child.avatarText,
        }}
      >
        {child.initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[16px] font-semibold text-ink">
          {child.name}
        </div>
        <div className="text-[13px] text-faint">{subtitle}</div>
      </div>
      {hasBadge ? (
        <span
          className="flex-none text-[11px] font-extrabold rounded-[999px] px-[9px] py-[5px]"
          style={{
            backgroundColor: child.badgeBg,
            color: child.badgeText,
          }}
        >
          {child.badgeLabel}
        </span>
      ) : (
        <ChevronRightIcon className="flex-none" />
      )}
    </Link>
  );
}
