import type { ReactNode } from "react";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { createServerClient } from "@/utils/supabase/server";

interface AppShellProps {
  roomShortName: string;
  children: ReactNode;
  onOpenNewPost?: () => void;
}

export async function AppShell({
  roomShortName,
  children,
  onOpenNewPost,
}: AppShellProps) {
  // Create Supabase server client to get the real user session
  const supabase = await createServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Extract user data for the sidebar and top bar
  const sidebarUser = session
    ? {
        name:
          session.user.user_metadata?.name ||
          session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0] ||
          "Usuario",
        role: session.user.role || "Maestra",
        initials:
          session.user.user_metadata?.initials ||
          (session.user.email?.split("@")[0] || "U")
            .split("")
            .join("")
            .toUpperCase().substring(0, 2),
      }
    : undefined;

  return (
    <div className="flex min-h-screen bg-cream lg:h-screen lg:overflow-hidden">
      <Sidebar
        roomShortName={roomShortName}
        currentUser={sidebarUser}
        onOpenNewPost={onOpenNewPost}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar currentUser={sidebarUser} />

        <main className="min-w-0 flex-1 lg:h-screen lg:overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}