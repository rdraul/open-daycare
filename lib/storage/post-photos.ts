import { createClient } from "@/utils/supabase/client";

export const POST_PHOTOS_BUCKET = "post-photos";
export const MAX_POST_PHOTOS = 4;

// Uploads files to post-photos/{uid}/{uuid}-{name} and returns their paths.
// Throws on the first failure after removing anything already uploaded,
// so a failed publish never leaves orphan objects behind.
export async function uploadPostPhotos(files: File[]): Promise<string[]> {
  if (files.length === 0) return [];
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Iniciá sesión para publicar fotos");

  const uploadedPaths: string[] = [];
  try {
    for (const file of files) {
      const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage
        .from(POST_PHOTOS_BUCKET)
        .upload(path, file, { contentType: file.type || undefined });
      if (error) throw new Error(`No se pudo subir la foto "${file.name}": ${error.message}`);
      uploadedPaths.push(path);
    }
  } catch (error) {
    await removePostPhotos(uploadedPaths);
    throw error;
  }
  return uploadedPaths;
}

export async function removePostPhotos(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const supabase = createClient();
  await supabase.storage.from(POST_PHOTOS_BUCKET).remove(paths);
}
