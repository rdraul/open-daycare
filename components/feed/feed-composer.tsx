import { CameraIcon } from "@/components/icons";
import type { StaffUser } from "@/lib/mock-data";

interface FeedComposerProps {
  currentUser: StaffUser;
}

export function FeedComposer({ currentUser }: FeedComposerProps) {
  return (
    <a
      href="#"
      className="mb-6 flex items-center gap-[14px] rounded-[18px] border border-line bg-surface px-[18px] py-[14px] shadow-[0_4px_14px_-10px_rgba(120,90,60,0.4)]"
    >
      <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white">
        {currentUser.initials}
      </div>
      <span className="flex-1 text-[15px] text-faint">
        Compartí un momento…
      </span>
      <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-xl bg-coral-soft text-coral">
        <CameraIcon />
      </span>
    </a>
  );
}
