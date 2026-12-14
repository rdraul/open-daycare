"use client";

import { useState, useEffect, useRef } from "react";
import {
  NEW_POST_TYPE_LABEL,
  NEW_POST_TYPE_COLORS,
  type Child,
  type FeedPostPhoto,
  type NewPostType,
} from "@/lib/mock-data";

export const MAX_POST_PHOTOS = 4;

export interface NewPostSelection {
  type: NewPostType;
  body: string;
  childIds: string[];
  roomId: string | null;
  photoFiles: File[];
  keepPhotoIds: string[];
  removedPhotoPaths: string[];
}

export interface PostInitialValues {
  type: NewPostType;
  body: string;
  childIds: string[];
  roomId?: string | null;
  existingPhotos?: FeedPostPhoto[];
}

interface NewPostModalProps {
  open: boolean;
  kids: Child[];
  rooms: Array<{ id: string; name: string }>;
  initial?: PostInitialValues;
  onClose: () => void;
  onPublish: (selection: NewPostSelection) => Promise<void>;
}

export function NewPostModal({ open, kids, rooms, initial, onClose, onPublish }: NewPostModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [type, setType] = useState<NewPostType | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [photoFiles, setPhotoFiles] = useState<Array<{ file: File; url: string }>>([]);
  const [existingPhotos, setExistingPhotos] = useState<FeedPostPhoto[]>([]);
  const [removedPhotoPaths, setRemovedPhotoPaths] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset the form every time the modal opens: empty audience for a new
  // post, the post's own values when editing. State adjustment during
  // render (React docs pattern) instead of an effect.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSelectedIds(initial?.childIds ?? []);
      setRoomId(initial?.roomId ?? rooms[0]?.id ?? null);
      setType(initial?.type ?? null);
      setDescription(initial?.body ?? "");
      photoFiles.forEach((p) => URL.revokeObjectURL(p.url));
      setPhotoFiles([]);
      setExistingPhotos(initial?.existingPhotos ?? []);
      setRemovedPhotoPaths([]);
      setErrorMsg(null);
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const isAnnouncement = type === "announcement";
  const totalPhotos = existingPhotos.length + photoFiles.length;
  const hasPhotos = totalPhotos > 0;
  const blockedChildren = hasPhotos
    ? kids.filter((kid) => selectedIds.includes(kid.id) && kid.photoConsent === false)
    : [];
  const allSelected = kids.length > 0 && selectedIds.length === kids.length;

  const toggleChild = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((selectedId) => selectedId !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    setSelectedIds((prev) =>
      prev.length === kids.length ? [] : kids.map((kid) => kid.id),
    );
  };

  const handleFilesPicked = (picked: FileList | null) => {
    const room = MAX_POST_PHOTOS - totalPhotos;
    if (!picked || room <= 0) return;
    const additions = Array.from(picked)
      .slice(0, room)
      .map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPhotoFiles((prev) => [...prev, ...additions]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePickedPhoto = (index: number) => {
    setPhotoFiles((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingPhoto = (photo: FeedPostPhoto) => {
    setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    setRemovedPhotoPaths((prev) => [...prev, photo.path]);
  };

  const handlePublish = async () => {
    if (!type || !description.trim()) {
      setErrorMsg("Elegí un tipo y escribí una descripción");
      return;
    }
    if (isAnnouncement) {
      if (!roomId) {
        setErrorMsg("Elegí la sala para el anuncio");
        return;
      }
    } else if (selectedIds.length === 0) {
      setErrorMsg("Elegí al menos un niño");
      return;
    }
    if (blockedChildren.length > 0) {
      setErrorMsg(
        `Sin consentimiento de foto: ${blockedChildren.map((c) => c.name.split(" ")[0]).join(", ")}. Quitá las fotos o destildalos.`,
      );
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onPublish({
        type,
        body: description.trim(),
        childIds: isAnnouncement ? [] : selectedIds,
        roomId: isAnnouncement ? roomId : null,
        photoFiles: isAnnouncement ? [] : photoFiles.map((p) => p.file),
        // Switching to announcement drops every photo (announcements carry none).
        keepPhotoIds: isAnnouncement ? [] : existingPhotos.map((p) => p.id),
        removedPhotoPaths: isAnnouncement
          ? [...removedPhotoPaths, ...existingPhotos.map((p) => p.path)]
          : removedPhotoPaths,
      });
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "No se pudo publicar");
      setSubmitting(false);
      return;
    }
    onClose();
  };

  if (!open) return null;

  const submitLabel = initial ? "Guardar cambios" : "Publicar";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={initial ? "Editar publicación" : "Nueva publicación"}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-[580px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-[20px]">
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-extrabold text-muted hover:text-ink"
          >
            Cancelar
          </button>
          <h2 className="font-display text-[20px] font-semibold text-ink">
            {initial ? "Editar publicación" : "Nueva publicación"}
          </h2>
          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={submitting}
            className="text-[14px] font-extrabold text-[#D9583C] hover:text-[#c04a30] disabled:opacity-50"
          >
            {submitting ? "Guardando…" : submitLabel}
          </button>
        </div>

        <div className="space-y-[20px]">
          {errorMsg && <p className="text-[12.5px] font-extrabold text-red-600">{errorMsg}</p>}

          {!isAnnouncement && (
            <div>
              <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
                PARA
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {kids.map((child) => {
                  const isSelected = selectedIds.includes(child.id);
                  return (
                    <button
                      key={child.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleChild(child.id)}
                      className={`flex items-center gap-[8px] rounded-full border py-[6px] pr-[14px] pl-[6px] text-[13px] font-bold transition-colors ${
                        isSelected
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink hover:border-[#D8CBBA]"
                      }`}
                    >
                      <span
                        className="flex h-[26px] w-[26px] items-center justify-center rounded-full font-display text-[12px] font-semibold"
                        style={{
                          backgroundColor: isSelected ? child.avatarBg : "#F4ECE1",
                          color: isSelected ? child.avatarText : "#94887B",
                        }}
                      >
                        {child.initials}
                      </span>
                      {child.name.split(" ")[0]}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={allSelected}
                  onClick={toggleAll}
                  className={`rounded-full border px-[16px] py-[6px] text-[13px] font-bold transition-colors ${
                    allSelected
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-[#D8CBBA]"
                  }`}
                >
                  Toda la sala
                </button>
              </div>
            </div>
          )}

          {isAnnouncement && (
            <div>
              <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
                SALA
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {rooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    aria-pressed={roomId === room.id}
                    onClick={() => setRoomId(room.id)}
                    className={`rounded-full border px-[16px] py-[6px] text-[13px] font-bold transition-colors ${
                      roomId === room.id
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink hover:border-[#D8CBBA]"
                    }`}
                  >
                    {room.name}
                  </button>
                ))}
              </div>
              <p className="mt-[8px] text-[12px] font-bold text-faint">
                Los anuncios no llevan fotos ni niños etiquetados.
              </p>
            </div>
          )}

          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              TIPO
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {(Object.keys(NEW_POST_TYPE_LABEL) as NewPostType[])
                .filter((pt) => pt !== "mood")
                .map((pt) => {
                  const isSelected = type === pt;
                  const colors = NEW_POST_TYPE_COLORS[pt];
                  return (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setType(pt)}
                      className={`rounded-full px-[14px] py-[8px] text-[13px] font-bold border ${
                        isSelected ? "border-[#3F362E]" : "border-transparent"
                      }`}
                      style={{ backgroundColor: colors.bg, color: colors.text }}
                    >
                      {NEW_POST_TYPE_LABEL[pt]}
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              DESCRIPCIÓN
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contá cómo le fue hoy…"
              rows={4}
              maxLength={2000}
              className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none resize-y min-h-[120px]"
            />
          </div>

          {!isAnnouncement && (
            <div>
              <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
                FOTOS ({totalPhotos}/{MAX_POST_PHOTOS})
              </div>
              <div className="flex flex-wrap gap-[12px]">
                {existingPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative h-[96px] w-[140px] overflow-hidden rounded-[12px] border border-line bg-white"
                  >
                    {photo.url ? (
                      // Signed URL minted server-side for the private bucket.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo.url} alt={photo.alt} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[12px] font-bold text-muted">
                        {photo.path.split("/").pop()}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeExistingPhoto(photo)}
                      className="absolute right-[6px] bottom-[6px] rounded-md bg-black/60 px-[8px] py-[3px] text-[11px] font-extrabold text-white"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
                {photoFiles.map((picked, index) => (
                  <div
                    key={`${picked.file.name}-${index}`}
                    className="relative h-[96px] w-[140px] overflow-hidden rounded-[12px] border border-line bg-white"
                  >
                    {/* Local preview of a just-picked file. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={picked.url} alt={picked.file.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePickedPhoto(index)}
                      className="absolute right-[6px] bottom-[6px] rounded-md bg-black/60 px-[8px] py-[3px] text-[11px] font-extrabold text-white"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
                {totalPhotos < MAX_POST_PHOTOS && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-[96px] w-[96px] flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#D8CBBA] text-[#B0A290] hover:border-[#F2A78E] hover:text-[#D9583C]"
                  >
                    <span className="text-[24px] leading-none">+</span>
                    <span className="text-[12px] mt-[4px]">Agregar</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFilesPicked(e.target.files)}
                />
              </div>
              {blockedChildren.length > 0 && (
                <p className="mt-[10px] text-[12.5px] font-extrabold text-red-600">
                  Sin consentimiento de foto:{" "}
                  {blockedChildren.map((c) => c.name.split(" ")[0]).join(", ")}. Esta publicación
                  no puede llevar fotos mientras estén elegidos.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
