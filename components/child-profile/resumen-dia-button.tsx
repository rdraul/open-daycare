"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SunIcon } from "@/components/icons";
import { upsertDailySummary } from "@/app/kids-profile/actions";
import type { DailySummaryView } from "@/lib/mock-data";

interface ResumenDiaButtonProps {
  summary: DailySummaryView | null;
  childName: string;
  childId: string;
  canEdit: boolean;
}

function formatSleep(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} h ${rest} min` : `${hours} h`;
}

const inputClass =
  "w-full rounded-[12px] border border-line bg-white px-[12px] py-[9px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none";
const labelClass =
  "block text-[11px] font-extrabold tracking-[0.8px] text-muted mb-[4px]";

export function ResumenDiaButton({ summary, childName, childId, canEdit }: ResumenDiaButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSaving(true);
    setSaveError(null);
    const result = await upsertDailySummary(childId, {
      mealsCount: Number(form.get("mealsCount") ?? 0),
      sleepMinutes: Number(form.get("sleepMinutes") ?? 0),
      activitiesCount: Number(form.get("activitiesCount") ?? 0),
      mood: (form.get("mood") as string | null) || null,
      highlight: (form.get("highlight") as string | null) || null,
    });
    setSaving(false);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-ink p-[13px] text-[15px] font-extrabold text-white"
      >
        <SunIcon />
        Resumen del día
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Resumen del día"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div
            className="relative w-full max-w-[440px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-[6px]">
              <div>
                <h2 className="font-display text-[20px] font-semibold text-ink m-0">
                  Resumen del día
                </h2>
                <p className="text-[13px] text-muted mt-[2px]">
                  {childName}
                  {summary ? ` · ${summary.dateLabel}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[14px] font-extrabold text-muted hover:text-ink"
              >
                Cerrar
              </button>
            </div>

            {summary && !editing ? (
              <div className="space-y-[14px] mt-[14px]">
                <div className="grid grid-cols-3 gap-[10px] text-center">
                  <div className="rounded-[14px] border border-line bg-white px-[10px] py-[12px]">
                    <div className="font-display text-[20px] font-semibold text-ink">{summary.mealsCount}</div>
                    <div className="text-[11px] font-extrabold tracking-[0.6px] text-muted">COMIDAS</div>
                  </div>
                  <div className="rounded-[14px] border border-line bg-white px-[10px] py-[12px]">
                    <div className="font-display text-[20px] font-semibold text-ink">{formatSleep(summary.sleepMinutes)}</div>
                    <div className="text-[11px] font-extrabold tracking-[0.6px] text-muted">SUEÑO</div>
                  </div>
                  <div className="rounded-[14px] border border-line bg-white px-[10px] py-[12px]">
                    <div className="font-display text-[20px] font-semibold text-ink">{summary.activitiesCount}</div>
                    <div className="text-[11px] font-extrabold tracking-[0.6px] text-muted">ACTIVIDADES</div>
                  </div>
                </div>
                {summary.mood && (
                  <p className="text-[14.5px] text-ink m-0">
                    <span className="font-extrabold">Ánimo:</span> {summary.mood}
                  </p>
                )}
                {summary.highlight && (
                  <p className="text-[14.5px] text-ink m-0">
                    <span className="font-extrabold">Lo más lindo de hoy:</span> {summary.highlight}
                  </p>
                )}
              </div>
            ) : !editing ? (
              <p className="text-[14.5px] text-muted mt-[14px] m-0">
                Todavía no hay un resumen cargado para hoy.
              </p>
            ) : null}

            {canEdit && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="mt-[16px] rounded-[12px] border border-line bg-white px-[16px] py-[10px] text-[13px] font-extrabold text-[#C5503A]"
              >
                {summary ? "Editar resumen de hoy" : "Cargar resumen de hoy"}
              </button>
            )}

            {canEdit && editing && (
              <form onSubmit={(e) => void handleSave(e)} className="mt-[16px] space-y-[12px]">
                <div className="grid grid-cols-3 gap-[10px]">
                  <div>
                    <label htmlFor="summary-meals" className={labelClass}>COMIDAS</label>
                    <input id="summary-meals" name="mealsCount" type="number" min={0} max={20} defaultValue={summary?.mealsCount ?? 0} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="summary-sleep" className={labelClass}>SUEÑO (MIN)</label>
                    <input id="summary-sleep" name="sleepMinutes" type="number" min={0} max={1440} defaultValue={summary?.sleepMinutes ?? 0} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="summary-activities" className={labelClass}>ACTIVIDADES</label>
                    <input id="summary-activities" name="activitiesCount" type="number" min={0} max={50} defaultValue={summary?.activitiesCount ?? 0} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label htmlFor="summary-mood" className={labelClass}>Ánimo</label>
                  <input id="summary-mood" name="mood" type="text" defaultValue={summary?.mood ?? ""} maxLength={200} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="summary-highlight" className={labelClass}>LO MÁS LINDO DE HOY</label>
                  <textarea id="summary-highlight" name="highlight" defaultValue={summary?.highlight ?? ""} maxLength={300} rows={3} className={`${inputClass} resize-y`} />
                </div>
                {saveError && (
                  <p className="text-[12.5px] font-extrabold text-red-600 m-0">{saveError}</p>
                )}
                <div className="flex gap-[8px]">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-[12px] bg-ink px-[18px] py-[10px] text-[13px] font-extrabold text-white disabled:opacity-50"
                  >
                    {saving ? "Guardando…" : "Guardar resumen"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-[12px] border border-line bg-white px-[16px] py-[10px] text-[13px] font-extrabold text-muted"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
