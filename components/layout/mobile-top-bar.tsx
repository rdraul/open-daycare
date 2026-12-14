import Link from "next/link";
import { SunIcon } from "@/components/icons";
import type { NavigationItem } from "@/components/layout/navigation";

interface MobileTopBarProps {
  currentUser?: {
    name: string;
    role: string;
    initials: string;
  };
  navigationItems?: NavigationItem[];
  activePath?: string;
}

export function MobileTopBar({
  currentUser,
  navigationItems = [],
  activePath = "/",
}: MobileTopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-[11px]">
          <div className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white">
            <SunIcon width="18" height="18" />
          </div>
          <span className="font-display text-base font-semibold leading-none text-ink">
            OpenDayCare
          </span>
        </Link>

        <Link
          href="/account"
          title="Mi cuenta"
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white"
        >
          {currentUser?.initials || "U"}
        </Link>
      </header>

      {navigationItems.length > 0 && (
        <nav
          aria-label="Navegación principal"
          className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-line bg-surface px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === activePath ||
              (item.href === "/kids" && activePath === "/kids-profile");
            const isNewPost = item.label === "Nueva publicación";

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isNewPost
                    ? "flex min-w-[64px] flex-col items-center gap-1 rounded-[14px] px-2 py-1.5 text-[11px] font-extrabold text-white"
                    : isActive
                      ? "flex min-w-[64px] flex-col items-center gap-1 rounded-[14px] px-2 py-1.5 text-[11px] font-extrabold text-coral-strong"
                      : "flex min-w-[64px] flex-col items-center gap-1 rounded-[14px] px-2 py-1.5 text-[11px] font-semibold text-[#6E6359]"
                }
                style={
                  isNewPost
                    ? {
                        background:
                          "linear-gradient(180deg,#F4977E,#EE8164)",
                        boxShadow:
                          "0 8px 18px -8px rgba(238,129,100,0.75)",
                      }
                    : undefined
                }
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
