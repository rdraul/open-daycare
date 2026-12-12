"use client";

import { useEffect, useState } from "react";
import { SunIcon } from "@/components/icons";
import type { DailySummaryView } from "@/lib/mock-data";

interface ResumenDiaButtonProps {
  summary: DailySummaryView | null;
  childName: string;
}

function formatSleep(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} h ${rest} min` : `${hours} h`;
}

export function ResumenDiaButton({ summary, childName }: ResumenDiaButtonProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
            className="relative w-full max-w-[440px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4"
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

            {summary ? (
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
            ) : (
              <p className="text-[14.5px] text-muted mt-[14px] m-0">
                Todavía no hay un resumen cargado para hoy.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
