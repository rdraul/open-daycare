"use client";

import { useState, useEffect, FormEvent } from "react";
import type { Child } from "@/lib/mock-data";
import {
  generateKidId,
  calculateAgeFromDMY,
  formatBirthDateDisplay,
  parseAllergyText,
  getAllergyBadge,
  randomAvatarColor,
} from "@/lib/mock-data";

interface AddChildModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (child: Child) => void;
}

const ROOMS = ["Soles", "Estrellas", "Arcoíris"];

function maskDate(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function validateDMY(dmy: string): string | null {
  if (dmy.length < 10) return "La fecha de nacimiento es obligatoria (dd/mm/aaaa)";
  const parts = dmy.split("/");
  if (parts.length !== 3) return "Ingresa una fecha de nacimiento válida";
  const [ddStr, mmStr, yyyyStr] = parts;
  const dd = parseInt(ddStr, 10);
  const mm = parseInt(mmStr, 10);
  const yyyy = parseInt(yyyyStr, 10);
  if (isNaN(dd) || isNaN(mm) || isNaN(yyyy)) return "Ingresa una fecha de nacimiento válida";
  if (mm < 1 || mm > 12) return "Ingresa una fecha de nacimiento válida";
  const daysInMonth = new Date(yyyy, mm, 0).getDate();
  if (dd < 1 || dd > daysInMonth) return "Ingresa una fecha de nacimiento válida";
  const birth = new Date(yyyy, mm - 1, dd);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (birth > today) return "La fecha de nacimiento no puede ser futura";
  const age = calculateAgeFromDMY(dmy);
  if (age > 6) return "El niño no puede tener más de 6 años";
  return null;
}

export function AddChildModal({ open, onClose, onAdd }: AddChildModalProps) {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [room, setRoom] = useState(ROOMS[0]);
  const [allergiesText, setAllergiesText] = useState("");
  const [medicalNotes, setMedicalNotes] = useState("");
  const [errors, setErrors] = useState<{ name?: string; birthdate?: string; room?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleBirthdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBirthdate(maskDate(e.target.value));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; birthdate?: string; room?: string } = {};
    if (!name.trim()) newErrors.name = "El nombre completo es obligatorio";
    const bdErr = validateDMY(birthdate);
    if (bdErr) newErrors.birthdate = bdErr;
    if (!room) newErrors.room = "La sala es obligatoria";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    const age = calculateAgeFromDMY(birthdate);
    const initials = name.trim().charAt(0).toUpperCase();
    const colors = randomAvatarColor();
    const allergyTypes = parseAllergyText(allergiesText);
    const badge = getAllergyBadge(allergyTypes);

    const id = generateKidId(name.trim()) || `child-${Date.now()}`;
    const newChild: Child = {
      id,
      name: name.trim(),
      initials,
      age,
      parentsLinked: null,
      avatarBg: colors.bg,
      avatarText: colors.text,
      badgeLabel: badge?.label,
      badgeBg: badge?.bg,
      badgeText: badge?.text,
      room,
      birthdate: formatBirthDateDisplay(birthdate),
      medicalNotes: medicalNotes.trim() || undefined,
    };

    onAdd(newChild);
    // reset
    setName("");
    setBirthdate("");
    setRoom(ROOMS[0]);
    setAllergiesText("");
    setMedicalNotes("");
    setErrors({});
    setSubmitting(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Agregar niño"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-[520px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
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
              Agregar niño
            </h2>
            <button
              type="submit"
              disabled={submitting}
              className="text-[14px] font-extrabold text-[#D9583C] disabled:opacity-50"
            >
              {submitting ? "Guardando…" : "Guardar"}
            </button>
          </div>

          <div className="space-y-[18px]">
            <div>
              <label htmlFor="child-name" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                NOMBRE COMPLETO
              </label>
              <input
                id="child-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Martina López"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                maxLength={60}
              />
              {errors.name && <p className="mt-[6px] text-[12.5px] font-extrabold text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="child-birthdate" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                FECHA DE NACIMIENTO
              </label>
              <input
                id="child-birthdate"
                type="text"
                inputMode="numeric"
                value={birthdate}
                onChange={handleBirthdateChange}
                placeholder="dd/mm/aaaa"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                maxLength={10}
              />
              {errors.birthdate && <p className="mt-[6px] text-[12.5px] font-extrabold text-red-600">{errors.birthdate}</p>}
            </div>

            <div>
              <label htmlFor="child-room" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                SALA
              </label>
              <select
                id="child-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
              >
                {ROOMS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              {errors.room && <p className="mt-[6px] text-[12.5px] font-extrabold text-red-600">{errors.room}</p>}
            </div>

            <div>
              <label htmlFor="child-allergies" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                ALERGIAS (ETIQUETAS)
              </label>
              <input
                id="child-allergies"
                type="text"
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
                placeholder="Ej. Maní, Lactosa"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                maxLength={80}
              />
            </div>

            <div>
              <label htmlFor="child-notes" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                NOTAS MÉDICAS
              </label>
              <textarea
                id="child-notes"
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Indicaciones, medicación, contactos…"
                rows={3}
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none resize-none"
                maxLength={300}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}