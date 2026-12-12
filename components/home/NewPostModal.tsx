"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  NEW_POST_TYPE_LABEL,
  NEW_POST_TYPE_COLORS,
  type Child,
  type NewPostType,
} from "@/lib/mock-data";

export interface NewPostSelection {
  type: NewPostType;
  body: string;
  childIds: string[];
  photoFiles: File[];
}

interface NewPostModalProps {
  open: boolean;
  kids: Child[];
  onClose: () => void;
  onPublish: (selection: NewPostSelection) => Promise<void>;
}

export function NewPostModal({ open, kids, onClose, onPublish }: NewPostModalProps) {
  const allIds = useMemo(() => kids.map((kid) => kid.id), [kids]);
  const [selectedIds, setSelectedIds] = useState<string[]>(allIds);
  const [type, setType] = useState<NewPostType | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const allSelected = kids.length > 0 && selectedIds.length === kids.length;

  const toggleChild = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((selectedId) => selectedId !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    setSelectedIds((prev) => (prev.length === kids.length ? [] : allIds));
  };

  const handlePublish = async () => {
    if (!type || !description.trim()) {
      setErrorMsg("Elegí un tipo y escribí una descripción");
      return;
    }
    if (type !== "announcement" && selectedIds.length === 0) {
      setErrorMsg("Elegí al menos un niño (o cambiá el tipo a Anuncio)");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onPublish({ type, body: description.trim(), childIds: selectedIds, photoFiles });
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "No se pudo publicar");
      setSubmitting(false);
      return;
    }
    setSelectedIds(allIds);
    setType(null);
    setDescription("");
    setPhotoFiles([]);
    setSubmitting(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Nueva publicación"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-[580px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-[20px]">
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-extrabold text-muted hover:text-ink"
          >
            Cancelar
          </button>
          <h2 className="font-display text-[20px] font-semibold text-ink">
            Nueva publicación
          </h2>
          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={submitting}
            className="text-[14px] font-extrabold text-[#D9583C] hover:text-[#c04a30] disabled:opacity-50"
          >
            {submitting ? "Publicando…" : "Publicar"}
          </button>
        </div>

        <div className="space-y-[20px]">
          {errorMsg && (
            <p className="text-[12.5px] font-extrabold text-red-600">{errorMsg}</p>
          )}
          {/* PARA */}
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

          {/* TIPO */}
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
                    style={{
                      backgroundColor: colors.bg,
                      color: colors.text,
                    }}
                  >
                    {NEW_POST_TYPE_LABEL[pt]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* DESCRIPCIÓN */}
          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              DESCRIPCIÓN
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contá cómo le fue hoy…"
              rows={4}
              className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none resize-y min-h-[120px]"
            />
          </div>

          {/* FOTOS */}
          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              FOTOS
            </div>
            <div className="flex flex-wrap gap-[12px]">
              {photoFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex h-[96px] w-[140px] flex-col items-center justify-center rounded-[12px] border border-line bg-white px-[8px] text-center text-muted"
                >
                  <span className="text-[12px] font-bold text-ink line-clamp-2">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setPhotoFiles((prev) => prev.filter((_, i) => i !== index))}
                    className="mt-[6px] text-[11px] font-extrabold text-[#C5503A] hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-[96px] w-[96px] flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#D8CBBA] text-[#B0A290] hover:border-[#F2A78E] hover:text-[#D9583C]"
              >
                <span className="text-[24px] leading-none">+</span>
                <span className="text-[12px] mt-[4px]">Agregar</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const picked = Array.from(e.target.files ?? []).slice(0, 4);
                  setPhotoFiles(picked);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}