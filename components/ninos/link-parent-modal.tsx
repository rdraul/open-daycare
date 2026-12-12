"use client";

import { useState, useEffect, FormEvent } from "react";
import { XIcon } from "@/components/icons";
import { isValidEmail } from "@/lib/mock-data";
import type { NewInvitationInput, RelationshipType } from "@/lib/invitation-input";

interface LinkParentModalProps {
  open: boolean;
  kidName: string;
  onClose: () => void;
  onLink: (input: NewInvitationInput) => Promise<{ code: string; emailSent: boolean }>;
}

const ROLES: Array<{ value: RelationshipType; label: string }> = [
  { value: "mother", label: "Mamá" },
  { value: "father", label: "Papá" },
  { value: "guardian", label: "Tutor/a" },
];

export function LinkParentModal({ open, kidName, onClose, onLink }: LinkParentModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RelationshipType>("mother");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; email?: string } = {};
    if (!name.trim()) newErrors.name = "El nombre del padre/madre es obligatorio";
    if (!email.trim()) newErrors.email = "El email es obligatorio";
    else if (!isValidEmail(email.trim())) newErrors.email = "Ingresa un email válido";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await onLink({
        fullName: name.trim(),
        email: email.trim(),
        relationship: role,
      });
      setSentCode(result.code);
      setEmailSent(result.emailSent);
      setName("");
      setEmail("");
      setRole("mother");
      setErrors({});
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "No se pudo enviar la invitación");
    }
    setSubmitting(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Vincular padre"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-[480px] rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] p-[24px] mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="flex items-start justify-between mb-[16px]">
            <div>
              <h2 className="font-display text-[20px] font-semibold text-ink">
                Vincular padre
              </h2>
              <p className="text-[13px] text-muted mt-[2px]">a {kidName}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-[4px] text-muted hover:text-ink"
              aria-label="Cerrar"
            >
              <XIcon />
            </button>
          </div>

          {/* Info banner */}
          <div className="mb-[18px] flex gap-[10px] rounded-[12px] bg-[#E3ECFB] px-[14px] py-[12px] text-[13px] text-[#4E72C8]">
            <span className="flex-none mt-[1px]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            </span>
            <span>
              Le enviaremos un correo con un código para que active su cuenta. Solo verá el feed de {kidName}.
            </span>
          </div>

          <div className="space-y-[18px]">
            <div>
              <label htmlFor="parent-name" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                NOMBRE DEL PADRE/MADRE
              </label>
              <input
                id="parent-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Diego Fernández"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                maxLength={60}
              />
              {errors.name && <p className="mt-[6px] text-[12.5px] font-extrabold text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="parent-email" className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                EMAIL
              </label>
              <input
                id="parent-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full rounded-[12px] border border-line bg-white px-[16px] py-[12px] text-[14px] text-ink focus:border-[#F2A78E] focus:ring-1 focus:ring-[#F2A78E] outline-none"
                maxLength={80}
              />
              {errors.email && <p className="mt-[6px] text-[12.5px] font-extrabold text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                PARENTESCO
              </label>
              <div className="flex gap-[8px] flex-wrap">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`rounded-[12px] border px-[14px] py-[10px] text-[14px] font-bold ${
                      role === r.value
                        ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                        : "border-line bg-[#FFFDF9] text-ink"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-extrabold tracking-[0.8px] text-muted mb-[6px]">
                CÓDIGO DE INVITACIÓN
              </label>
              <div className="rounded-[12px] border border-dashed border-[#D8CBBA] bg-[#FBF1D6] px-[16px] py-[14px] text-center">
                <div className="font-display text-[24px] font-semibold tracking-[4px] text-ink">
                  {sentCode ?? "••••••"}
                </div>
                <div className="text-[12px] text-muted mt-[4px]">
                  {sentCode
                    ? emailSent
                      ? "Te lo enviamos por correo · Vence en 7 días"
                      : "No se pudo enviar el correo: compartí este código · Vence en 7 días"
                    : "El código se genera al enviar la invitación · Vence en 7 días"}
                </div>
              </div>
            </div>
          </div>

          {submitError && (
            <p className="mt-[14px] text-[12.5px] font-extrabold text-red-600">{submitError}</p>
          )}

          <div className="mt-[20px]">
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-[8px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[12px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)] disabled:opacity-50"
            >
              {submitting ? "Enviando…" : "Enviar invitación"}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}