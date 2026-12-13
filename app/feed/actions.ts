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
  // Storage object paths in the private 'post-photos' bucket, each under the
  // publisher's "<auth-uid>/" folder. Never public URLs.
  photoPaths?: string[];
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

  // Only accept storage paths inside the publisher's own bucket folder.
  // Anything URL-shaped (http/https) or escaping the folder is rejected, so a
  // client cannot register arbitrary external URLs or another user's object.
  const photoPaths = (input.photoPaths ?? [])
    .filter((path) => typeof path === "string" && path.length <= 2048)
    .filter((path) => path.startsWith(`${context.userId}/`))
    .filter((path) => !path.split("/").includes("..") && !path.startsWith("/"))
    .slice(0, 4);
  if (photoPaths.length > 0) {
    const { error: photoError } = await supabase
      .from("post_photos")
      .insert(photoPaths.map((path, index) => ({ post_id: postId, url: path, position: index })));
    if (photoError) {
      return { ok: false, error: `La publicación se creó pero no se pudieron guardar las fotos: ${photoError.message}` };
    }
  }

  revalidatePath("/");
  return { ok: true };
}

export type ToggleReactionResult =
  | { ok: true; reacted: boolean; likes: number }
  | { ok: false; error: string };

export async function toggleReaction(postId: string): Promise<ToggleReactionResult> {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Iniciá sesión para reaccionar" };

  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .maybeSingle();

  let reacted: boolean;
  if (existing) {
    const { error } = await supabase.from("reactions").delete().eq("id", existing.id as string);
    if (error) return { ok: false, error: error.message };
    reacted = false;
  } else {
    const { error } = await supabase
      .from("reactions")
      .insert({ post_id: postId, user_id: user.id, type: "love" });
    if (error) return { ok: false, error: error.message };
    reacted = true;
  }

  const { count } = await supabase
    .from("reactions")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId);
  revalidatePath("/");
  return { ok: true, reacted, likes: count ?? 0 };
}

export interface PostCommentView {
  id: string;
  authorName: string;
  body: string;
  createdAtLabel: string;
}

export async function getComments(postId: string): Promise<PostCommentView[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("comments")
    .select("id, body, created_at, users(full_name)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  return ((data ?? []) as unknown as Array<{
    id: string;
    body: string;
    created_at: string;
    users: { full_name: string } | null;
  }>).map((row) => ({
    id: row.id,
    authorName: row.users?.full_name ?? "Familia",
    body: row.body,
    createdAtLabel: new Date(row.created_at).toLocaleTimeString("es", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));
}

export type AddCommentResult = { ok: true; comment: PostCommentView } | { ok: false; error: string };

export async function addComment(postId: string, body: string): Promise<AddCommentResult> {
  const text = body?.trim() ?? "";
  if (!text) return { ok: false, error: "Escribí un comentario" };
  if (text.length > 500) return { ok: false, error: "El comentario es demasiado largo" };

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Iniciá sesión para comentar" };

  const { data, error } = await supabase
    .from("comments")
    .insert({ post_id: postId, author_id: user.id, body: text.slice(0, 500) })
    .select("id, body, created_at, users(full_name)")
    .single();
  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo comentar" };
  }

  const row = data as unknown as {
    id: string;
    body: string;
    created_at: string;
    users: { full_name: string } | null;
  };
  revalidatePath("/");
  return {
    ok: true,
    comment: {
      id: row.id,
      authorName: row.users?.full_name ?? "Familia",
      body: row.body,
      createdAtLabel: new Date(row.created_at).toLocaleTimeString("es", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  };
}
