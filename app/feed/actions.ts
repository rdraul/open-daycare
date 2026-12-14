"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/utils/supabase/server";
import { getCurrentUserContext, isStaffRole } from "@/lib/data/current-user";

export type DbPostType = "meal" | "nap" | "activity" | "achievement" | "photo" | "announcement";

export interface CreatePostInput {
  type: DbPostType;
  body: string;
  childIds: string[];
  roomId?: string | null;
  photoPaths?: string[];
}

export type CreatePostResult = { ok: true; postId: string } | { ok: false; error: string };
export type UpdatePostResult = CreatePostResult;
export type DeletePostResult = { ok: true } | { ok: false; error: string };

const POST_TYPES: DbPostType[] = ["meal", "nap", "activity", "achievement", "photo", "announcement"];
const MAX_PHOTOS = 4;

interface ValidatedPostFields {
  type: DbPostType;
  body: string;
  childIds: string[];
  roomId: string | null;
  photoPaths: string[];
  blockedByConsent: string[];
}

// photoPaths must live under the author's own storage folder; anything else
// (other users' objects, external URLs) is rejected.
function sanitizePhotoPaths(paths: string[] | undefined, userId: string): string[] {
  const prefix = `${userId}/`;
  return [...new Set((paths ?? []).filter((p) => typeof p === "string" && p.startsWith(prefix) && p.length <= 2048 && !p.includes("..")))].slice(0, MAX_PHOTOS);
}

// Shared publish validation: staff/admin only, audience rules, announcement
// (explicit room, no children, no photos) and photo-consent blocking.
async function validatePostFields(
  input: CreatePostInput,
  userId: string,
  daycareId: string,
): Promise<ValidatedPostFields | { error: string }> {
  if (!POST_TYPES.includes(input.type)) return { error: "Tipo de publicación inválido" };

  const body = input.body?.trim() ?? "";
  if (!body) return { error: "La descripción es obligatoria" };
  if (body.length > 2000) return { error: "La descripción es demasiado larga" };

  const photoPaths = sanitizePhotoPaths(input.photoPaths, userId);
  if ((input.photoPaths?.length ?? 0) > photoPaths.length) {
    return { error: "Alguna foto no pertenece a tu cuenta" };
  }
  if (input.type === "announcement" && photoPaths.length > 0) {
    return { error: "Los anuncios no llevan fotos" };
  }

  const supabase = await createServerClient();
  const childIds = [...new Set((input.childIds ?? []).filter((id) => typeof id === "string" && id))];

  if (input.type === "announcement") {
    if (!input.roomId) return { error: "Elegí la sala para el anuncio" };
    const { data: room } = await supabase
      .from("rooms")
      .select("id")
      .eq("id", input.roomId)
      .eq("daycare_id", daycareId)
      .maybeSingle();
    if (!room) return { error: "La sala no pertenece a tu guardería" };
    return { type: input.type, body, childIds: [], roomId: input.roomId, photoPaths, blockedByConsent: [] };
  }

  if (childIds.length === 0) {
    return { error: "Elegí al menos un niño para esta publicación" };
  }
  const { data: children } = await supabase
    .from("children")
    .select("id, full_name, photo_consent, room_id")
    .in("id", childIds);
  const found = (children ?? []) as Array<{ id: string; full_name: string; photo_consent: boolean | null }>;
  if (found.length !== childIds.length) {
    return { error: "Alguno de los niños no pertenece a tu guardería" };
  }
  const blockedByConsent =
    photoPaths.length > 0
      ? found.filter((c) => c.photo_consent === false).map((c) => c.full_name.split(/\s+/)[0])
      : [];
  if (blockedByConsent.length > 0) {
    return { error: `Sin consentimiento de foto: ${blockedByConsent.join(", ")}` };
  }
  return { type: input.type, body, childIds, roomId: null, photoPaths, blockedByConsent };
}

// Staff-only post creation (enforced by posts_staff_insert + post_children
// write policies). On any insert failure the post row is deleted (cascade
// clears links/photos); the caller removes already-uploaded storage objects.
export async function createPost(input: CreatePostInput): Promise<CreatePostResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede publicar" };
  }
  const fields = await validatePostFields(input, context.userId, context.daycareId);
  if ("error" in fields) return { ok: false, error: fields.error };

  const supabase = await createServerClient();
  // Explicit UUID + no RETURNING: an insert with .select() must also pass the
  // SELECT policy, whose DEFINER helper cannot see the not-yet-committed row
  // (snapshot isolation) and would deny the returning row.
  const postId = randomUUID();
  const { error: postError } = await supabase.from("posts").insert({
    id: postId,
    author_id: context.userId,
    room_id: fields.roomId,
    type: fields.type,
    title: null,
    body: fields.body.slice(0, 2000),
    published_at: new Date().toISOString(),
  });
  if (postError) {
    return { ok: false, error: `No se pudo publicar: ${postError.message}` };
  }

  const rollback = async (message: string) => {
    await supabase.from("posts").delete().eq("id", postId);
    return { ok: false as const, error: message };
  };

  if (fields.childIds.length > 0) {
    const { error: linkError } = await supabase
      .from("post_children")
      .insert(fields.childIds.map((childId) => ({ post_id: postId, child_id: childId })));
    if (linkError) {
      return rollback(`No se pudieron etiquetar los niños: ${linkError.message}`);
    }
  }

  if (fields.photoPaths.length > 0) {
    const { error: photoError } = await supabase
      .from("post_photos")
      .insert(fields.photoPaths.map((path, index) => ({ post_id: postId, url: path, position: index })));
    if (photoError) {
      return rollback(`No se pudieron guardar las fotos: ${photoError.message}`);
    }
  }

  revalidatePath("/");
  return { ok: true, postId };
}

export interface UpdatePostInput extends CreatePostInput {
  keepPhotoIds?: string[];
}

// Author-only edit. Kept photos stay; removed photo rows are deleted (the
// caller deletes their storage objects after success); new photoPaths are
// appended after the kept ones. Consent/announcement rules re-apply.
export async function updatePost(postId: string, input: UpdatePostInput): Promise<UpdatePostResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede editar" };
  }

  const supabase = await createServerClient();
  const { data: existing } = await supabase
    .from("posts")
    .select("id, author_id, room_id, type, body")
    .eq("id", postId)
    .maybeSingle();
  if (!existing) return { ok: false, error: "La publicación no existe" };
  if ((existing as { author_id: string }).author_id !== context.userId) {
    return { ok: false, error: "Solo el autor puede editar esta publicación" };
  }

  const { data: existingPhotos } = await supabase
    .from("post_photos")
    .select("id, url, position")
    .eq("post_id", postId)
    .order("position", { ascending: true });
  const kept = ((existingPhotos ?? []) as Array<{ id: string; url: string; position: number }>).filter((p) =>
    (input.keepPhotoIds ?? []).includes(p.id),
  );
  const totalPhotos = kept.length + (input.photoPaths?.length ?? 0);
  if (totalPhotos > MAX_PHOTOS) return { ok: false, error: `Máximo ${MAX_PHOTOS} fotos por publicación` };

  // Consent check must consider kept photos too, not only newly added ones.
  const probePaths =
    kept.length > 0 && (input.photoPaths?.length ?? 0) === 0
      ? [`${context.userId}/__probe__`]
      : input.photoPaths;
  const fields = await validatePostFields({ ...input, photoPaths: probePaths }, context.userId, context.daycareId);
  if ("error" in fields) return { ok: false, error: fields.error };
  const newPhotoPaths = sanitizePhotoPaths(input.photoPaths, context.userId);

  const { error: updateError } = await supabase
    .from("posts")
    .update({ type: fields.type, room_id: fields.roomId, body: fields.body.slice(0, 2000) })
    .eq("id", postId);
  if (updateError) return { ok: false, error: `No se pudo guardar: ${updateError.message}` };

  const { error: unlinkError } = await supabase.from("post_children").delete().eq("post_id", postId);
  if (unlinkError) return { ok: false, error: `No se pudo actualizar la audiencia: ${unlinkError.message}` };
  if (fields.childIds.length > 0) {
    const { error: linkError } = await supabase
      .from("post_children")
      .insert(fields.childIds.map((childId) => ({ post_id: postId, child_id: childId })));
    if (linkError) return { ok: false, error: `No se pudieron etiquetar los niños: ${linkError.message}` };
  }

  const removedIds = ((existingPhotos ?? []) as Array<{ id: string }>).filter(
    (p) => !(input.keepPhotoIds ?? []).includes(p.id),
  );
  if (removedIds.length > 0) {
    const { error: removeError } = await supabase
      .from("post_photos")
      .delete()
      .in("id", removedIds.map((p) => p.id));
    if (removeError) return { ok: false, error: `No se pudieron quitar las fotos: ${removeError.message}` };
  }
  if (newPhotoPaths.length > 0) {
    const start = kept.length;
    const { error: photoError } = await supabase.from("post_photos").insert(
      newPhotoPaths.map((path, index) => ({ post_id: postId, url: path, position: start + index })),
    );
    if (photoError) return { ok: false, error: `No se pudieron guardar las fotos: ${photoError.message}` };
  }

  revalidatePath("/");
  return { ok: true, postId };
}

// Author-only delete. Returns the storage paths so the caller can remove the
// objects (rows cascade with the post).
export async function deletePost(postId: string): Promise<DeletePostResult & { photoPaths?: string[] }> {
  const context = await getCurrentUserContext();
  if (!context) return { ok: false, error: "Iniciá sesión para borrar" };
  if (!isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede borrar" };
  }

  const supabase = await createServerClient();
  const { data: existing } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", postId)
    .maybeSingle();
  if (!existing) return { ok: false, error: "La publicación no existe" };
  if ((existing as { author_id: string }).author_id !== context.userId) {
    return { ok: false, error: "Solo el autor puede borrar esta publicación" };
  }

  const { data: photos } = await supabase.from("post_photos").select("url").eq("post_id", postId);
  const photoPaths = ((photos ?? []) as Array<{ url: string }>).map((p) => p.url);

  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) return { ok: false, error: `No se pudo borrar: ${error.message}` };

  revalidatePath("/");
  return { ok: true, photoPaths };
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
