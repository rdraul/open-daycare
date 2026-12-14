import Link from "next/link";
import { ActivateForm } from "@/app/auth/activate-account/activate-form";

// searchParams-dependent: render blocking at request time (Next 16).
export const instant = false;

interface ActivateAccountPageProps {
  searchParams: Promise<{ code?: string; email?: string }>;
}

export default async function ActivateAccountPage({ searchParams }: ActivateAccountPageProps) {
  const { code = "", email = "" } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FBF4EC] p-[40px] font-sans antialiased">
      <div className="w-full max-w-[440px]">
        <div className="flex h-[58px] w-[58px] items-center justify-center rounded-[18px] mb-[22px] shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]">
          <div
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[18px] overflow-hidden"
            style={{ background: "linear-gradient(155deg,#F8C3A8,#F2937A)" }}
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4 1.4M17.7 6.3l1.4 1.4" />
            </svg>
          </div>
        </div>
        <h1 className="font-display font-semibold text-[32px] leading-[1.15] m-0 mb-[8px] text-[#3F362E]">
          Bienvenida a OpenDayCare
        </h1>
        <p className="m-0 mb-[26px] text-[#94887B] text-[15.5px] leading-1.55">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para activar la cuenta.
        </p>

        <div className="flex items-center gap-[14px] border-[1.5px] border-[#EADFD0] bg-white rounded-[16px] px-[16px] py-[14px] mb-[22px]">
          <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#A9D9E8] font-display font-semibold text-[19px] text-[#1F7A93]">
            ★
          </div>
          <div>
            <div className="text-[13px] text-[#94887B]">Te invitaron a seguir el día de</div>
            <div className="font-display font-semibold text-[17px] text-[#3F362E]">
              tu hijo · en su guardería
            </div>
          </div>
        </div>

        <ActivateForm initialCode={code} initialEmail={email} />

        <p className="text-center mt-[22px] text-[#94887B] text-[14.5px]">
          ¿Ya tenés cuenta?{" "}
          <Link href="/auth/login" className="text-[#C5503A] font-black">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
