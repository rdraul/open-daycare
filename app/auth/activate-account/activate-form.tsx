"use client";

import { useState } from "react";
import Link from "next/link";
import { activateAccount } from "@/app/auth/activate-account/actions";

interface ActivateFormProps {
  initialCode: string;
  initialEmail: string;
}

export function ActivateForm({ initialCode, initialEmail }: ActivateFormProps) {
  const [code, setCode] = useState(initialCode);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ needsEmailConfirmation: boolean } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Necesitamos tu autorización para compartir fotos dentro de la app");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setSubmitting(true);
    const result = await activateAccount({ code, email, password });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess({ needsEmailConfirmation: result.needsEmailConfirmation });
  }

  if (success) {
    return (
      <div className="rounded-[16px] border-[1.5px] border-[#EADFD0] bg-white px-[20px] py-[22px] mb-[18px]">
        <h2 className="font-display font-semibold text-[20px] text-[#3F362E] m-0 mb-[8px]">
          ¡Cuenta vinculada!
        </h2>
        <p className="m-0 mb-[16px] text-[14.5px] text-[#94887B] leading-1.55">
          {success.needsEmailConfirmation
            ? "Revisá tu correo para confirmar la cuenta y después iniciá sesión."
            : "Tu cuenta quedó asociada a tu hijo. Ya podés iniciar sesión."}
        </p>
        <Link
          href="/auth/login"
          className="block text-center w-full py-[14px] rounded-[15px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-black text-[15px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]">
        CÓDIGO DE INVITACIÓN
      </div>
      <input
        name="code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        required
        placeholder="ABC123"
        className="w-full px-[16px] py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[18px] tracking-[3px] font-bold font-display text-[#3F362E] mb-[18px]"
      />
      <div className="text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]">
        EMAIL
      </div>
      <input
        name="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        placeholder="tu@email.com"
        className="w-full px-[16px] py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] mb-[18px] font-sans"
      />
      <div className="text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]">
        CREAR CONTRASEÑA
      </div>
      <input
        name="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
        placeholder="••••••••"
        className="w-full px-[16px] py-[14px] rounded-[14px] border-[1.5px] border-[#F2A78E] bg-white text-[15px] text-[#3F362E] mb-[18px] font-sans"
      />

      <label className="flex items-start gap-[12px] bg-[#FBF1D6] rounded-[14px] px-[16px] py-[14px] mb-[24px] cursor-pointer select-none">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="flex-none mt-[2px] h-[18px] w-[18px] accent-[#5FB97E]"
        />
        <span className="text-[14px] text-[#8A7234] leading-1.45">
          Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la app.
        </span>
      </label>

      {error && (
        <p className="mb-[16px] text-[13px] font-extrabold text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-[15px] rounded-[15px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-black text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] disabled:opacity-50"
      >
        {submitting ? "Activando…" : "Activar mi cuenta"}
      </button>
    </form>
  );
}
