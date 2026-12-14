import { createServerClient } from "@/utils/supabase/server";
import { formatBirthDateDisplay } from "@/lib/mock-data";
import type { ChildProfileData, Parent } from "@/lib/mock-data";
import { mapChildToCard } from "@/lib/data/children";
import type { DbChildRow } from "@/lib/data/children";
import { getCurrentUserContext, initialsOf, isStaffRole } from "@/lib/data/current-user";
import { RELATIONSHIP_LABELS } from "@/lib/invitation-input";
import type { RelationshipType } from "@/lib/invitation-input";

export interface ChildProfileBundle {
  data: ChildProfileData;
}

function isoToDisplay(isoDate: string | null): string {
  if (!isoDate) return "—";
  const [yyyy, mm, dd] = isoDate.split("-");
  return formatBirthDateDisplay(`${dd}/${mm}/${yyyy}`);
}

function allergiesBody(tags: string[], medicalNotes: string | null): string {
  const parts: string[] = [];
  if (tags.length > 0) {
    const translated = tags.map((tag) => {
      if (tag === "peanut") return "Maní";
      if (tag === "lactose") return "Lactosa";
      if (tag === "gluten") return "Gluten";
      return tag;
    });
    parts.push(`Alergias registradas: ${translated.join(", ")}.`);
  }
  if (medicalNotes?.trim()) parts.push(medicalNotes.trim());
  return parts.length > 0 ? parts.join(" ") : "Sin alergias ni notas médicas registradas.";
}

// Real child profile: child + room, linked parents and pending invitations.
export async function getChildProfile(childId: string): Promise<ChildProfileBundle | null> {
  const supabase = await createServerClient();

  const { data: childRow } = await supabase
    .from("children")
    .select(
      "id, room_id, full_name, birth_date, enrolled_at, medical_notes, allergy_tags, parent_children(count), rooms(name)",
    )
    .eq("id", childId)
    .single();
  if (!childRow) return null;

  const room = childRow.rooms as unknown as { name: string } | null;
  const roomName = room?.name ?? "Sin sala";
  const child = mapChildToCard(childRow as unknown as DbChildRow, roomName);

  const { data: linkRows } = await supabase
    .from("parent_children")
    .select("relationship, users(id, full_name, status)")
    .eq("child_id", childId);
  const linkedParents: Parent[] = ((linkRows ?? []) as unknown as Array<{
    relationship: RelationshipType;
    users: { id: string; full_name: string; status: string } | null;
  }>)
    .filter((row) => row.users)
    .map((row) => ({
      id: row.users!.id,
      name: row.users!.full_name,
      initials: initialsOf(row.users!.full_name),
      role: RELATIONSHIP_LABELS[row.relationship] ?? "Tutor/a",
      status: row.users!.status === "active" ? "activa" : "pendiente",
    }));

  // Defense in depth: pending invitations never reach a parent's payload,
  // even though the current RLS policy would let them read those rows.
  const context = await getCurrentUserContext();
  const includePendingInvitations = isStaffRole(context?.role);
  const { data: invitationRows } = includePendingInvitations
    ? await supabase
        .from("invitations")
        .select("id, full_name, relationship, status, expires_at")
        .eq("child_id", childId)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
    : { data: null };
  const now = Date.now();
  const pendingParents: Parent[] = ((invitationRows ?? []) as unknown as Array<{
    id: string;
    full_name: string;
    relationship: RelationshipType;
    expires_at: string;
  }>)
    .filter((row) => new Date(row.expires_at).getTime() >= now)
    .map((row) => ({
      id: `invitation-${row.id}`,
      invitationId: row.id,
      name: row.full_name,
      initials: initialsOf(row.full_name),
      role: RELATIONSHIP_LABELS[row.relationship] ?? "Tutor/a",
      status: "pendiente" as const,
    }));

  const todayDate = new Date();
  const todayIso = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, "0")}-${String(todayDate.getDate()).padStart(2, "0")}`;
  const { data: summaryRow } = await supabase
    .from("daily_summaries")
    .select("meals_count, sleep_minutes, activities_count, mood, highlight")
    .eq("child_id", childId)
    .eq("date", todayIso)
    .maybeSingle();

  return {
    data: {
      dailySummary: summaryRow
        ? {
            dateLabel: todayDate
              .toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })
              .replace(/\./g, ""),
            mealsCount: (summaryRow.meals_count as number) ?? 0,
            sleepMinutes: (summaryRow.sleep_minutes as number) ?? 0,
            activitiesCount: (summaryRow.activities_count as number) ?? 0,
            mood: (summaryRow.mood as string | null) ?? null,
            highlight: (summaryRow.highlight as string | null) ?? null,
          }
        : null,
      child,
      birthdate: isoToDisplay(childRow.birth_date as string | null),
      room: roomName,
      entryDate: isoToDisplay(childRow.enrolled_at as string | null),
      allergiesTitle: "ALERGIAS Y NOTAS",
      allergiesBody: allergiesBody(
        (childRow.allergy_tags as string[] | null) ?? [],
        childRow.medical_notes as string | null,
      ),
      parents: [...linkedParents, ...pendingParents],
    },
  };
}
