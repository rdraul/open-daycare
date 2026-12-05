import { SunIcon } from "@/components/icons";
import type { StaffUser } from "@/lib/mock-data";

interface MobileTopBarProps {
  currentUser: StaffUser;
}

export function MobileTopBar({ currentUser }: MobileTopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
      <a href="#" className="flex items-center gap-[11px]">
        <div className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white">
          <SunIcon width="18" height="18" />
        </div>
        <span className="font-display text-base font-semibold leading-none text-ink">
          OpenDayCare
        </span>
      </a>

      <a
        href="#"
        title="Mi cuenta"
        className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white"
      >
        {currentUser.initials}
      </a>
    </header>
  );
}
