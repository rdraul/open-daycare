"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { signIn } from "@/app/auth/login/actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await signIn(null, formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
    // On success the server action redirects.
  };

  return (
    <div className="min-h-screen grid grid-cols-[1.05fr_1fr] bg-[#FBF4EC] text-[#3F362E] font-sans antialiased">
      {/* Left panel — brand */}
      <div
        className="relative bg-gradient-to-br from-[#F6A98E] via-[#F2937A] to-[#EC7E62] text-white flex flex-col justify-between p-[56px_60px]"
        style={{
          background: "linear-gradient(155deg,#F6A98E 0%,#F2937A 45%,#EC7E62 100%)",
        }}
      >
        <div className="absolute w-[420px] h-[420px] rounded-full bg-white/12 top-[-140px] right-[-120px]" />
        <div className="absolute w-[300px] h-[300px] rounded-full bg-white/10 bottom-[-110px] left-[-80px]" />
        <div className="relative flex items-center gap-[13px]">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/22 flex items-center justify-center">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </div>
          <span className="font-display font-semibold text-[21px] tracking-[0.5px]">
            OpenDayCare
          </span>
        </div>
        <div className="relative">
          <h1 className="font-display font-semibold text-[42px] leading-[1.12] m-0 mb-[18px]">
            El día de cada niño,<br />
            compartido con su familia.
          </h1>
          <p className="text-[17px] leading-1.6 m-0 max-w-[430px] text-white/92">
            Publicá momentos, gestioná las salas y mantené a las familias cerca, desde un solo lugar.
          </p>
        </div>
        <div className="relative text-[14px] text-white/90">
          🌿 Guardería Sala Soles
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex items-center justify-center p-[40px]">
        <div className="w-full max-w-[392px]">
          <h2 className="font-display font-semibold text-[30px] m-0 mb-[6px] text-[#3F362E]">
            Iniciar sesión
          </h2>
          <p className="m-0 mb-[28px] text-[#94887B] text-[15px]">
            Ingresá para ver el día de hoy.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email" className="block text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[9px]">
              EMAIL
            </label>
            <input
              defaultValue="caro@opendaycare.com"
              type="email"
              autoComplete="email"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              className="w-full px-[16px] py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] mb-[18px] font-sans"
              id="email"
              name="email"
              required
            />
            <label htmlFor="password" className="block text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]">
              CONTRASEÑA
            </label>
            <input
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              className="w-full px-[16px] py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] mb-[10px] font-sans"
              id="password"
              name="password"
              required
            />
            <div className="text-right mb-[20px]">
              <span className="text-[#C5503A] text-[13.5px] font-bold cursor-pointer">
                ¿Olvidaste tu contraseña?
              </span>
            </div>

            {error && (
              <p
                id="login-error"
                role="alert"
                className="mb-[14px] rounded-[12px] bg-red-50 px-[14px] py-[10px] text-[13px] font-bold text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="block text-center w-full py-[15px] rounded-[15px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-black text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] disabled:opacity-60"
            >
              {loading ? "Iniciando sesión..." : "Iniciar sesión"}
            </button>
          </form>

          <p className="text-center mt-[24px] text-[#94887B] text-[14.5px]">
            ¿Te invitó la guardería?{" "}
            <Link href="/auth/activate-account" className="text-[#C5503A] font-black">
              Activá tu cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
