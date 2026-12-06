import type { ReactNode } from "react";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Sidebar } from "@/components/layout/sidebar";
import type { StaffUser } from "@/lib/mock-data";

interface AppShellProps {
  roomShortName: string;
  currentUser: StaffUser;
  children: ReactNode;
  onOpenNewPost?: () => void;
}

export function AppShell({
  roomShortName,
  currentUser,
  children,
  onOpenNewPost,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-cream lg:h-screen lg:overflow-hidden">
      <Sidebar roomShortName={roomShortName} currentUser={currentUser} onOpenNewPost={onOpenNewPost} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar currentUser={currentUser} />

        <main className="min-w-0 flex-1 lg:h-screen lg:overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
