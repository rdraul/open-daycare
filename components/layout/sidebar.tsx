import Link from "next/link";
import { LogoutIcon, PlusIcon, SunIcon } from "@/components/icons";
import type { NavigationItem } from "@/components/layout/navigation";
import type { StaffUser } from "@/lib/mock-data";

interface SidebarProps {
  roomShortName: string;
  currentUser?: StaffUser;
  isStaff?: boolean;
  navigationItems?: NavigationItem[];
  activePath?: string;
  onOpenNewPost?: () => void;
}

export function Sidebar({
  roomShortName,
  currentUser,
  isStaff = false,
  navigationItems = [],
  activePath = "/",
  onOpenNewPost,
}: SidebarProps) {
  // The prominent "Nueva publicación" CTA is staff-only; nav items exclude
  // it on desktop (handled here) but include it in the mobile bottom bar.
  const navItems = navigationItems.filter(
    (item) => item.label !== "Nueva publicación",
  );

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] flex-none flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
      <Link href="/" className="flex items-center gap-[11px] px-2 pt-1 pb-[22px]">
        <div className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-xl bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white">
          <SunIcon />
        </div>
        <div>
          <div className="font-display text-[17px] font-semibold leading-none text-ink">
            OpenDayCare
          </div>
          <div className="mt-[2px] text-[11.5px] text-faint">
            {roomShortName}
          </div>
        </div>
      </Link>

      {isStaff && (
        <Link
          href="/?new=1"
          onClick={onOpenNewPost}
          className="mb-[18px] flex w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] p-3 text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)]"
        >
          <PlusIcon />
          Nueva publicación
        </Link>
      )}

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === activePath ||
            (item.href === "/kids" && activePath === "/kids-profile");

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "flex items-center gap-3 rounded-xl bg-coral-soft px-3 py-[11px] text-[14.5px] font-extrabold text-coral-strong"
                  : "flex items-center gap-3 rounded-xl px-3 py-[11px] text-[14.5px] font-semibold text-[#6E6359]"
              }
            >
              <Icon />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-[10px] border-t border-line pt-[14px]">
        <div className="flex items-center gap-[11px] px-2 py-1.5">
          <div className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white">
            {currentUser?.initials ?? "?"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-ink">
              {currentUser?.name ?? "Sin sesión"}
            </div>
            <div className="text-xs text-faint">
              {currentUser ? `${currentUser.role} · ${roomShortName}` : roomShortName}
            </div>
          </div>
          <a
            href="/auth/signout"
            title="Cerrar sesión"
            className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-cream text-muted"
          >
            <LogoutIcon />
          </a>
        </div>
      </div>
    </aside>
  );
}
