"use client";

import { useState, useEffect } from "react";
import {
  getNewPostTargets,
  NEW_POST_TYPE_LABEL,
  NEW_POST_TYPE_COLORS,
  type NewPostType,
  type NewPostTarget,
} from "@/lib/mock-data";

interface NewPostModalProps {
  open: boolean;
  onClose: () => void;
  onPublish: () => void;
}

export function NewPostModal({ open, onClose, onPublish }: NewPostModalProps) {
  const [target, setTarget] = useState<NewPostTarget | null>(null);
  const [type, setType] = useState<NewPostType | null>(null);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const targets = getNewPostTargets();

  const handlePublish = () => {
    if (!target || !type || !description.trim()) return;
    onPublish();
    setTarget(null);
    setType(null);
    setDescription("");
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
            onClick={handlePublish}
            className="text-[14px] font-extrabold text-[#D9583C] hover:text-[#c04a30]"
          >
            Publicar
          </button>
        </div>

        <div className="space-y-[20px]">
          {/* PARA */}
          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              PARA
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {targets.map((t) => {
                const isSelected =
                  target?.type === t.type &&
                  (t.type === "all" ? true : target.type === "kid" && t.type === "kid" && target.id === t.id);
                const key = t.type === "all" ? "all" : t.id;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTarget(t)}
                    className={`flex items-center gap-[6px] rounded-full border px-[14px] py-[8px] text-[13px] font-bold ${
                      isSelected
                        ? "border-[#D9583C] bg-[#FBE3D8] text-[#D9583C]"
                        : "border-line bg-white text-ink"
                    }`}
                  >
                    {t.type === "kid" && (
                      <span
                        className="flex h-[24px] w-[24px] items-center justify-center rounded-full text-[11px] font-semibold"
                        style={{ backgroundColor: t.avatarBg, color: t.avatarColor }}
                      >
                        {t.initial}
                      </span>
                    )}
                    {t.type === "all" ? t.label : t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TIPO */}
          <div>
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[10px]">
              TIPO
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {(Object.keys(NEW_POST_TYPE_LABEL) as NewPostType[]).map((pt) => {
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
            <div className="flex gap-[12px]">
              <div className="flex h-[96px] w-[96px] items-center justify-center rounded-[12px] border border-line bg-white text-muted text-[12px]">
                Foto
              </div>
              <button
                type="button"
                className="flex h-[96px] w-[96px] flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#D8CBBA] text-[#B0A290]"
                disabled
              >
                <span className="text-[24px] leading-none">+</span>
                <span className="text-[12px] mt-[4px]">Agregar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}