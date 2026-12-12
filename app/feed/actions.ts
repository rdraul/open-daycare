"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/utils/supabase/server";
import { getCurrentUserContext } from "@/lib/data/current-user";

export type DbPostType = "meal" | "nap" | "activity" | "achievement" | "photo" | "announcement";

export interface CreatePostInput {
  type: DbPostType;
  body: string;
  childIds: string[];
}

export type CreatePostResult = { ok: true } | { ok: false; error: string };

const POST_TYPES: DbPostType[] = ["meal", "nap", "activity", "achievement", "photo", "announcement"];

// Staff-only post creation (enforced by posts_staff_insert + post_children
// write policies). Announcements target a room (first selected child's room)
// or the whole daycare when no child is selected; other types tag children.
export async function createPost(input: CreatePostInput): Promise<CreatePostResult> {
  const context = await getCurrentUserContext();
  if (!context || (context.role !== "staff" && context.role !== "admin")) {
    return { ok: false, error: "Solo el personal de la guardería puede publicar" };
  }
  if (!POST_TYPES.includes(input.type)) {
    return { ok: false, error: "Tipo de publicación inválido" };
  }

  const body = input.body?.trim() ?? "";
  if (!body) return { ok: false, error: "La descripción es obligatoria" };
  if (body.length > 2000) return { ok: false, error: "La descripción es demasiado larga" };

  const childIds = [...new Set((input.childIds ?? []).filter((id) => typeof id === "string" && id))];
  if (input.type !== "announcement" && childIds.length === 0) {
    return { ok: false, error: "Elegí al menos un niño para esta publicación" };
  }

  const supabase = await createServerClient();

  let firstRoomId: string | null = null;
  if (childIds.length > 0) {
    const { data: children } = await supabase
      .from("children")
      .select("id, room_id")
      .in("id", childIds);
    const found = (children ?? []) as Array<{ id: string; room_id: string | null }>;
    if (found.length !== childIds.length) {
      return { ok: false, error: "Alguno de los niños no pertenece a tu guardería" };
    }
    firstRoomId = found[0]?.room_id ?? null;
  }

  const roomId = input.type === "announcement" ? firstRoomId : null;
  // Explicit UUID + no RETURNING: an insert with .select() must also pass the
  // SELECT policy, whose DEFINER helper cannot see the not-yet-committed row
  // (snapshot isolation) and would deny the returning row.
  const postId = randomUUID();
  const { error: postError } = await supabase.from("posts").insert({
    id: postId,
    author_id: context.userId,
    room_id: roomId,
    type: input.type,
    title: null,
    body: body.slice(0, 2000),
    published_at: new Date().toISOString(),
  });
  if (postError) {
    return { ok: false, error: `No se pudo publicar: ${postError.message}` };
  }

  if (input.type !== "announcement" && childIds.length > 0) {
    const { error: linkError } = await supabase
      .from("post_children")
      .insert(childIds.map((childId) => ({ post_id: postId, child_id: childId })));
    if (linkError) {
      return { ok: false, error: `La publicación se creó pero no se pudieron etiquetar los niños: ${linkError.message}` };
    }
  }

  revalidatePath("/");
  return { ok: true };
}
