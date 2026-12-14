import { createServerClient } from "@/utils/supabase/server";
import type { Child, FeedPost, PostType, StaffUser } from "@/lib/mock-data";
import { mapChildToCard } from "@/lib/data/children";
import type { DbChildRow } from "@/lib/data/children";
import {
  getCurrentUserContext,
  initialsOf,
  firstNameOf,
} from "@/lib/data/current-user";
import type { CurrentUserContext } from "@/lib/data/current-user";

export interface FeedData {
  context: CurrentUserContext;
  currentUser: StaffUser;
  isStaff: boolean;
  postableChildren: Child[];
  rooms: Array<{ id: string; name: string }>;
  daycareName: string;
  roomShortName: string;
  childrenCount: number;
  dateLabel: string;
  posts: FeedPost[];
}

interface DbPostRow {
  id: string;
  author_id: string;
  room_id: string | null;
  type: PostType;
  title: string | null;
  body: string;
  published_at: string;
  post_children: Array<{
    child_id: string;
    children: { full_name: string } | null;
  }> | null;
  post_photos: Array<{ id: string; url: string; position: number }> | null;
  reactions: Array<{ user_id: string }> | null;
  comments: Array<{ count: number }> | null;
}

const ROLE_LABELS: Record<CurrentUserContext["role"], string> = {
  staff: "Maestra",
  admin: "Admin",
  parent: "Familia",
};

function embedCount(rows: Array<{ count: number }> | null): number {
  return rows?.[0]?.count ?? 0;
}

// post_photos.url stores the storage path; tolerate legacy public URLs.
function photoPathFromStoredValue(value: string): string {
  const marker = "/object/public/post-photos/";
  const signMarker = "/object/sign/post-photos/";
  const idx = value.indexOf(marker);
  if (idx >= 0) return value.slice(idx + marker.length).split("?")[0];
  const signIdx = value.indexOf(signMarker);
  if (signIdx >= 0) return value.slice(signIdx + signMarker.length).split("?")[0];
  return value;
}

function mapPostToCard(
  row: DbPostRow,
  currentUserId: string,
  signedUrlByPath: Map<string, string>,
): FeedPost {
  const childNames = (row.post_children ?? [])
    .map((entry) => entry.children?.full_name)
    .filter((name): name is string => Boolean(name));
  const firstNames = childNames.map(firstNameOf);
  const hasChildren = childNames.length > 0;
  const photos = [...(row.post_photos ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((photo) => {
      const path = photoPathFromStoredValue(photo.url);
      return {
        id: photo.id,
        path,
        url: signedUrlByPath.get(path),
        alt: row.title ?? "Foto adjunta",
      };
    });
  const firstPhoto = photos[0];

  return {
    id: row.id,
    authorId: row.author_id,
    roomId: row.room_id,
    childIds: (row.post_children ?? []).map((entry) => entry.child_id),
    type: row.type,
    author: hasChildren
      ? {
          kind: "child",
          name: firstNames.join(", "),
          initials: initialsOf(childNames[0]).charAt(0),
        }
      : { kind: "announcement" },
    publishedTime: new Date(row.published_at).toLocaleTimeString("es", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    audience: hasChildren
      ? { kind: "childFamily", childName: firstNames.join(", ") }
      : { kind: "room" },
    body: row.title ? `${row.title}: ${row.body}` : row.body,
    likes: row.reactions?.length ?? 0,
    reactedByMe: (row.reactions ?? []).some((r) => r.user_id === currentUserId),
    comments: embedCount(row.comments),
    photo: firstPhoto?.url ? { url: firstPhoto.url, alt: firstPhoto.alt } : undefined,
    photos: photos.length > 0 ? photos : undefined,
  };
}

function todayLabel(): string {
  return new Date()
    .toLocaleDateString("es", { weekday: "long", day: "numeric", month: "short" })
    .replace(/\./g, "");
}

// Posts visible to the signed-in user under RLS (staff: own daycare;
// parents: tagged to their children + room/general announcements).
export async function getFeedData(): Promise<FeedData | null> {
  const context = await getCurrentUserContext();
  if (!context) return null;

  const supabase = await createServerClient();

  const { data: roomRows } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("daycare_id", context.daycareId)
    .order("name", { ascending: true });
  const rooms = (roomRows ?? []) as Array<{ id: string; name: string }>;

  let childrenCount = 0;
  if (rooms.length > 0) {
    const { count } = await supabase
      .from("children")
      .select("id", { count: "exact", head: true })
      .in("room_id", rooms.map((room) => room.id))
      .eq("status", "active");
    childrenCount = count ?? 0;
  }

  const { data: postRows } = await supabase
    .from("posts")
    .select(
      "id, author_id, room_id, type, title, body, published_at, post_children(child_id, children(full_name)), post_photos(id, url, position), reactions(user_id), comments(count)",
    )
    .order("published_at", { ascending: false })
    .limit(50);

  const rows = (postRows ?? []) as unknown as DbPostRow[];
  const photoPaths = [
    ...new Set(rows.flatMap((row) => (row.post_photos ?? []).map((p) => photoPathFromStoredValue(p.url)))),
  ];
  const signedUrlByPath = new Map<string, string>();
  if (photoPaths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("post-photos")
      .createSignedUrls(photoPaths, 3600);
    for (const entry of signed ?? []) {
      if (entry.path && entry.signedUrl) signedUrlByPath.set(entry.path, entry.signedUrl);
    }
  }

  const posts = rows.map((row) => mapPostToCard(row, context.userId, signedUrlByPath));

  const isStaff = context.role === "staff" || context.role === "admin";
  let postableChildren: Child[] = [];
  if (isStaff && rooms.length > 0) {
    const { data: childRows } = await supabase
      .from("children")
      .select("id, room_id, full_name, birth_date, medical_notes, allergy_tags, photo_consent, parent_children(count)")
      .in("room_id", rooms.map((room) => room.id))
      .eq("status", "active")
      .order("full_name", { ascending: true });
    const roomNameById = new Map(rooms.map((room) => [room.id, room.name]));
    postableChildren = ((childRows ?? []) as unknown as DbChildRow[]).map((row) =>
      mapChildToCard(row, roomNameById.get(row.room_id ?? "") ?? ""),
    );
  }

  return {
    context,
    isStaff,
    postableChildren,
    rooms,
    currentUser: {
      name: context.fullName,
      role: ROLE_LABELS[context.role],
      initials: initialsOf(context.fullName),
    },
    daycareName: context.daycareName,
    roomShortName: rooms[0]?.name ?? context.daycareName,
    childrenCount,
    dateLabel: todayLabel(),
    posts,
  };
}
