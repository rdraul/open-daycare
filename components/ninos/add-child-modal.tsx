"use client";

import { useState, FormEvent } from "react";
import { XIcon } from "@/components/icons";
import type { Child } from "@/lib/mock-data";
import {
  validateBirthdate,
  MAX_CHILD_AGE,
  MIN_CHILD_AGE,
  type ChildValidationError,
} from "@/lib/child-validation";

interface AddChildModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (child: Omit<Child, "id">) => void;
}

const ROOMS = ["Sala Soles", "Sala Luna", "Sala Estrella", "Sala Mar"];

export function AddChildModal({
  open,
  onClose,
  onAdd,
}: AddChildModalProps) {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [room, setRoom] = useState(ROOMS[0]);
  const [birthdateError, setBirthdateError] = useState<
    ChildValidationError | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const result = validateBirthdate(birthdate);
    setBirthdateError(result.error ? result.error : null);

    if (!result.valid) {
      setSubmitting(false);
      return;
    }

    const newChild: Omit<Child, "id"> = {
      name,
      initials: name.trim().charAt(0).toUpperCase(),
      age: computeAge(birthdate),
      parentsLinked: null,
      avatarBg: "#A9D9E8",
      avatarText: "#1F7A93",
    };

    onAdd(newChild);
    setSubmitting(false);
    onClose();
  };

  const handleBirthdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBirthdate(e.target.value);
    // Validación en tiempo real mientras el usuario escribe
    if (e.target.value) {
      const result = validateBirthdate(e.target.value);
      setBirthdateError(result.error ? result.error : null);
    } else {
      setBirthdateError(null);
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label="Agregar niño"
      >
        {/* Fondo */}
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
        {/* Panel */}
        <div
          className="relative w-full max-w-[430px] rounded-[24px] border border-line bg-surface shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] animate-in fade-in slide-in-from-top-2 duration-300"
        >
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="font-display text-[20px] font-semibold text-ink">
              Agregar niño
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-[8px] text-muted hover:bg-surface-light hover:text-ink transition-colors"
              aria-label="Cerrar"
            >
              <XIcon />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-[18px]">
            <div>
              <label
                htmlFor="child-name"
                className="block text-[14px] font-extrabold text-muted mb-[6px]"
              >
                Nombre del niño
              </label>
              <input
                id="child-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Mateo Fernández"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                required
                maxLength={60}
              />
            </div>

            <div>
              <label
                htmlFor="child-birthdate"
                className="block text-[14px] font-extrabold text-muted mb-[6px]"
              >
                Fecha de nacimiento
              </label>
              <input
                id="child-birthdate"
                type="date"
                value={birthdate}
                onChange={handleBirthdateChange}
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                required
              />
              {birthdateError && (
                <p
                  className="mt-[6px] text-[12.5px] font-extrabold text-red-strong"
                >
                  {getErrorMessage(birthdateError)}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="child-room"
                className="block text-[14px] font-extrabold text-muted mb-[6px]"
              >
                Sala
              </label>
              <select
                id="child-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
              >
                {ROOMS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-[10px] pt-[8px]">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-[18px] py-[10px] rounded-[12px] border border-line bg-white text-[14px] font-extrabold text-muted disabled:opacity-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting || !!birthdateError || !name.trim()}
                className="px-[18px] py-[10px] rounded-[12px] bg-[#F4977E] text-[14px] font-extrabold text-white disabled:opacity-50 shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)] transition-colors"
              >
                {submitting ? "Guardando…" : "Guardar niño"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

function computeAge(birthdate: string): number {
  const today = new Date();
  const birth = new Date(birthdate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

function getErrorMessage(error: ChildValidationError): string {
  const messages: Record<ChildValidationError, string> = {
    required: "La fecha de nacimiento es obligatoria",
    invalid: "Ingresa una fecha de nacimiento válida",
    future: "La fecha de nacimiento no puede ser futura",
    tooOld: `El niño no puede tener más de ${MAX_CHILD_AGE} años`,
    tooYoung: `El niño debe tener al menos ${MIN_CHILD_AGE} año`,
  };
  return messages[error];
}
