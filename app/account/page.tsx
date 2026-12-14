import { createServerClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";

// Session-dependent: render blocking at request time (Next 16).
export const instant = false;

export default async function AccountPage() {
  await connection();
  const supabase = await createServerClient();
  
  // Get the current session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // If no session, redirect to login
  if (!session) {
    return redirect('/auth/login?callbackUrl=/account');
  }

  // If session is valid, render the protected content
  return (
    <div className="min-h-screen bg-[#FBF4EC] text-[#3F362E] font-sans antialiased">
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="font-display text-[32px] font-semibold mb-6">
          Bienvenido, {session.user.email}
        </h1>
        
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md mx-auto">
          <p className="text-[16px] mb-6">
            Has iniciado sesión exitosamente en OpenDayCare.
          </p>
          
          <div className="space-y-4">
            <div>
              <span className="font-medium">Nombre de usuario:</span>
              <span className="text-[#3F362E]">{session.user.email}</span>
            </div>
            
            <div>
              <span className="font-medium">Fecha de creación:</span>
              <span className="text-[#3F362E]">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-[#EADFD0]">
            <form action="/auth/signout" method="get">
              <button
                type="submit"
                className="w-full py-[12px] rounded-[12px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-black text-[15px] shadow-[0_5px_10px_-2px_rgba(238,129,100,0.7)]"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}