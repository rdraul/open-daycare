import { createServerClient } from "@/utils/supabase/server";
import { getAllergyBadge, formatBirthDateDisplay } from "@/lib/mock-data";
import type { AllergyType, Child } from "@/lib/mock-data";
import { getCurrentUserContext, initialsOf } from "@/lib/data/current-user";
import type { CurrentUserContext } from "@/lib/data/current-user";

export interface DbRoom {
  id: string;
  name: string;
}

export interface RoomSection {
  room: DbRoom;
  children: Child[];
}

export interface KidsBoardData {
  context: CurrentUserContext;
  rooms: DbRoom[];
  sections: RoomSection[];
}

export interface DbChildRow {
  id: string;
  room_id: string | null;
  full_name: string;
  birth_date: string | null;
  medical_notes: string | null;
  allergy_tags: string[] | null;
  photo_consent?: boolean | null;
  parent_children: Array<{ count: number }> | null;
}

// Same palette as lib/mock-data AVATAR_COLORS; picked deterministically by id
// hash so a child's avatar color is stable across renders.
const AVATAR_COLORS: Array<{ bg: string; text: string }> = [
  { bg: "#A9D9E8", text: "#1F7A93" },
  { bg: "#F4B8CC", text: "#C44A7A" },
  { bg: "#B9DEC4", text: "#3E8B62" },
  { bg: "#F4DC8E", text: "#9A7B1E" },
  { bg: "#C9B6E8", text: "#7B5FC0" },
];

function avatarColorFor(id: string): { bg: string; text: string } {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function ageFromBirthDate(birthDate: string | null): number {
  if (!birthDate) return 0;
  const [yyyy, mm, dd] = birthDate.split("-").map((part) => parseInt(part, 10));
  if (!yyyy || !mm || !dd) return 0;
  const today = new Date();
  let age = today.getFullYear() - yyyy;
  const monthDiff = today.getMonth() - (mm - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dd)) age--;
  return age < 0 ? 0 : age;
}

function birthDateDisplay(birthDate: string | null): string | undefined {
  if (!birthDate) return undefined;
  const [yyyy, mm, dd] = birthDate.split("-");
  return formatBirthDateDisplay(`${dd}/${mm}/${yyyy}`);
}

export function mapChildToCard(row: DbChildRow, roomName: string): Child {
  const colors = avatarColorFor(row.id);
  const tags = row.allergy_tags ?? [];
  const knownTags = tags.filter((tag): tag is AllergyType =>
    ["peanut", "lactose", "gluten"].includes(tag),
  );
  const badge =
    getAllergyBadge(knownTags) ??
    (tags.length > 0
      ? { label: tags[0].toUpperCase(), bg: "#FBD8CC", text: "#D9684A" }
      : null);
  const parentsCount = row.parent_children?.[0]?.count ?? 0;

  return {
    id: row.id,
    name: row.full_name,
    initials: initialsOf(row.full_name).charAt(0),
    age: ageFromBirthDate(row.birth_date),
    parentsLinked: parentsCount > 0 ? parentsCount : null,
    badgeLabel: badge?.label,
    badgeBg: badge?.bg,
    badgeText: badge?.text,
    avatarBg: colors.bg,
    avatarText: colors.text,
    room: roomName,
    birthdate: birthDateDisplay(row.birth_date),
    medicalNotes: row.medical_notes ?? undefined,
    photoConsent: row.photo_consent ?? true,
  };
}

// Rooms + active children of the signed-in user's daycare, grouped by room.
export async function getKidsBoardData(): Promise<KidsBoardData | null> {
  const context = await getCurrentUserContext();
  if (!context) return null;

  const supabase = await createServerClient();
  const { data: roomRows } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("daycare_id", context.daycareId)
    .order("name", { ascending: true });
  const rooms = (roomRows ?? []) as DbRoom[];

  if (rooms.length === 0) {
    return { context, rooms, sections: [] };
  }

  const { data: childRows } = await supabase
    .from("children")
    .select("id, room_id, full_name, birth_date, medical_notes, allergy_tags, parent_children(count)")
    .in("room_id", rooms.map((room) => room.id))
    .eq("status", "active")
    .order("full_name", { ascending: true });
  const children = (childRows ?? []) as unknown as DbChildRow[];

  const sections = rooms.map((room) => ({
    room,
    children: children
      .filter((child) => child.room_id === room.id)
      .map((child) => mapChildToCard(child, room.name)),
  }));

  return { context, rooms, sections };
}
