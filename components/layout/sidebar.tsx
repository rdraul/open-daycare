import Link from "next/link";
import {
  AccountIcon,
  BellIcon,
  ChildrenIcon,
  HomeIcon,
  LogoutIcon,
  PlusIcon,
  SunIcon,
} from "@/components/icons";
import { createServerClient } from "@/utils/supabase/server";

// Type that works for both mock data and Supabase user
type SidebarUser = {
  name: string;
  role: string;
  initials: string;
};

// Extended type that also supports Supabase user metadata
type SupabaseUser = {
  name?: string;
  email?: string;
  user_metadata?: {
    name?: string;
  };
  role?: string;
};

// Extract user data from Supabase session, falling back to mock user shape
function getSidebarUser(
  user?: SupabaseUser | SidebarUser
): SidebarUser {
  if (!user) {
    // Default fallback user
    return {
      name: "Usuario",
      role: "Maestra",
      initials: "U",
    };
  }

  // If it's a mock StaffUser shape
  if ("initials" in user && "name" in user && "role" in user) {
    return {
      name: user.name,
      role: user.role,
      initials: user.initials,
    };
  }

  // If it's a Supabase user
  const name =
    user.name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Usuario";

  const initials =
    user.initials ||
    (name ? name.split(" ").map((n) => n[0]).join("") : "U").substring(0, 2).toUpperCase();

  const role = user.role || "Maestra";

  return {
    name,
    role,
    initials: initials.length > 2 ? initials.substring(0, 2) : initials.toUpperCase(),
  };
}

export function Sidebar({ roomShortName, currentUser, onOpenNewPost }: {
  roomShortName: string;
  currentUser?: SidebarUser | SupabaseUser;
  onOpenNewPost?: () => void;
}) {
  const sidebarUser = getSidebarUser(currentUser);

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

      <button
        type="button"
        onClick={onOpenNewPost}
        className="mb-[18px] flex w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] p-3 text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)]"
      >
        <PlusIcon />
        Nueva publicación
      </button>

      <nav className="flex flex-1 flex-col gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={
                item.active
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
            {sidebarUser.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-ink">
              {sidebarUser.name}
            </div>
            <div className="text-xs text-faint">
              {sidebarUser.role} · {roomShortName}
            </div>
          </div>
          <a
            href="#"
            title="Cerrar sesión"
            className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-cream text-muted"
            onClick={async () => {
              // Sign out when clicking the avatar in sidebar
              const supabase = await createServerClient();
              const { error } = await supabase.auth.signOut();
              if (error) console.error("Error signing out:", error);
              // Reload or redirect
              window.location.href = "/login";
            }}
          >
            <LogoutIcon />
          </a>
        </div>
      </div>
    </aside>
  );
}

// Keep the old navigation items for reference
const navigationItems = [
  { label: "Feed", href: "/", icon: HomeIcon, active: true },
  { label: "Niños", href: "/kids", icon: ChildrenIcon, active: false },
  { label: "Avisos", href: "#", icon: BellIcon, active: false },
  { label: "Mi cuenta", href: "#", icon: AccountIcon, active: false },
];