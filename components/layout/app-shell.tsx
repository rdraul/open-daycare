import type { ReactNode } from "react";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { getNavigationItems } from "@/components/layout/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import {
  getCurrentUserContext,
  initialsOf,
  isStaffRole,
  roleLabelFor,
} from "@/lib/data/current-user";

interface AppShellProps {
  roomShortName: string;
  children: ReactNode;
  onOpenNewPost?: () => void;
  activePath?: string;
}

export async function AppShell({
  roomShortName,
  children,
  onOpenNewPost,
  activePath = "/",
}: AppShellProps) {
  // Identity and role come from the DB profile (public.users), never from
  // Auth session metadata.
  const context = await getCurrentUserContext();
  const isStaff = isStaffRole(context?.role);

  const sidebarUser = context
    ? {
        name: context.fullName,
        role: roleLabelFor(context.role),
        initials: initialsOf(context.fullName),
      }
    : undefined;

  const navigationItems = context ? getNavigationItems(isStaff) : [];

  return (
    <div className="flex min-h-screen bg-cream lg:h-screen lg:overflow-hidden">
      <Sidebar
        roomShortName={roomShortName}
        currentUser={sidebarUser}
        isStaff={isStaff}
        navigationItems={navigationItems}
        activePath={activePath}
        onOpenNewPost={onOpenNewPost}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar
          currentUser={sidebarUser}
          navigationItems={navigationItems}
          activePath={activePath}
        />

        <main className="min-w-0 flex-1 pb-20 lg:h-screen lg:overflow-y-auto lg:pb-0">
          {children}
        </main>
      </div>
    </div>
  );
}
