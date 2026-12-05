import type { StaffUser } from "@/lib/mock-data";

interface FeedHeaderProps {
  roomName: string;
  childrenCount: number;
  dateLabel: string;
  currentUser: StaffUser;
}

export function FeedHeader({
  roomName,
  childrenCount,
  dateLabel,
  currentUser,
}: FeedHeaderProps) {
  const firstName = currentUser.name.split(" ")[0];

  return (
    <header className="mb-6">
      <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
        GUARDERÍA · {roomName.toUpperCase()}
      </div>
      <h1 className="m-0 font-display text-[30px] font-semibold text-ink">
        Buenas, {firstName}
      </h1>
      <p className="mt-[5px] text-[14.5px] text-muted">
        {childrenCount} niños · {dateLabel}
      </p>
    </header>
  );
}
