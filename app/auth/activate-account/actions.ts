"use server";

import { createServerClient } from "@/utils/supabase/server";
import { isValidEmail } from "@/lib/mock-data";

export interface ActivateAccountInput {
  code: string;
  email: string;
  password: string;
}

export type ActivateAccountResult =
  | { ok: true; needsEmailConfirmation: boolean }
  | { ok: false; error: string };

interface InvitationPreview {
  full_name: string;
  email: string;
  relationship: string;
  child_name: string;
  room_name: string;
  daycare_id: string;
  status: string;
  expires_at: string;
}

const RPC_ERROR_MESSAGES: Record<string, string> = {
  invalid_code: "Código de invitación inválido",
  expired_code: "Este código venció. Pedile uno nuevo a la guardería.",
  already_accepted: "Este código ya fue utilizado.",
  invitation_not_pending: "Esta invitación ya no está vigente.",
  user_mismatch: "El email no coincide con la invitación.",
  profile_daycare_mismatch: "No pudimos vincular tu cuenta con esta invitación.",
  child_without_room: "Esta invitación no está asociada a una sala válida.",
};

export async function activateAccount(input: ActivateAccountInput): Promise<ActivateAccountResult> {
  const code = input.code?.trim().toUpperCase() ?? "";
  const email = (input.email?.trim() ?? "").toLowerCase();
  const password = input.password ?? "";

  if (!code) return { ok: false, error: "Ingresá el código de invitación" };
  if (!isValidEmail(email)) return { ok: false, error: "Ingresa un email válido" };
  if (password.length < 8) return { ok: false, error: "La contraseña debe tener al menos 8 caracteres" };

  const supabase = await createServerClient();

  const { data: previewRows, error: previewError } = await supabase.rpc("get_invitation_preview", {
    p_code: code,
  });
  const preview = ((previewRows ?? []) as InvitationPreview[])[0];
  if (previewError || !preview) {
    return { ok: false, error: "Código de invitación inválido" };
  }
  if (preview.status === "accepted") {
    return { ok: false, error: "Este código ya fue utilizado. Iniciá sesión si ya tenés cuenta." };
  }
  if (preview.status === "expired" || new Date(preview.expires_at).getTime() < Date.now()) {
    return { ok: false, error: "Este código venció. Pedile uno nuevo a la guardería." };
  }
  if (preview.status !== "pending") {
    return { ok: false, error: "Esta invitación ya no está vigente." };
  }
  if (preview.email.toLowerCase() !== email) {
    return { ok: false, error: "El email no coincide con la invitación" };
  }

  // The on_auth_user_created trigger creates public.users from this metadata
  // (role parent, status pending). accept_invitation then links and activates.
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: preview.full_name,
        role: "parent",
        status: "pending",
        daycare_id: preview.daycare_id,
      },
    },
  });
  if (signUpError || !signUpData.user) {
    const message = /already|registered|exists/i.test(signUpError?.message ?? "")
      ? "Ya existe una cuenta con este email. Iniciá sesión."
      : (signUpError?.message ?? "No se pudo crear la cuenta");
    return { ok: false, error: message };
  }

  const { error: acceptError } = await supabase.rpc("accept_invitation", {
    p_code: code,
    p_user_id: signUpData.user.id,
  });
  if (acceptError) {
    const friendly =
      RPC_ERROR_MESSAGES[acceptError.message.trim()] ??
      "Tu cuenta se creó, pero no pudimos vincularla con la invitación.";
    return { ok: false, error: friendly };
  }

  return { ok: true, needsEmailConfirmation: !signUpData.session };
}
