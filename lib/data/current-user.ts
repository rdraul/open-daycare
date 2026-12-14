import { connection } from "next/server";
import { createServerClient } from "@/utils/supabase/server";

export type UserRole = "staff" | "parent" | "admin";

export interface CurrentUserContext {
  userId: string;
  fullName: string;
  role: UserRole;
  daycareId: string;
  daycareName: string;
}

export function isStaffRole(role: UserRole | null | undefined): boolean {
  return role === "staff" || role === "admin";
}

const ROLE_LABELS: Record<UserRole, string> = {
  staff: "Maestra",
  admin: "Admin",
  parent: "Familia",
};

export function roleLabelFor(role: UserRole): string {
  return ROLE_LABELS[role];
}

// Resolves the signed-in user's app profile + daycare (public.users row).
// Returns null when there is no session or no profile yet.
export async function getCurrentUserContext(): Promise<CurrentUserContext | null> {
  // Opts the route into request-time rendering (Next 16 cache components):
  // pages using this context read the clock (dates/ages) and session cookies.
  await connection();
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("full_name, role, daycare_id, daycares(name)")
    .eq("id", user.id)
    .single();
  if (!profile || !profile.daycare_id) return null;

  const daycare = profile.daycares as unknown as { name: string } | null;

  return {
    userId: user.id,
    fullName: profile.full_name as string,
    role: profile.role as CurrentUserContext["role"],
    daycareId: profile.daycare_id as string,
    daycareName: daycare?.name ?? "",
  };
}

export function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}
