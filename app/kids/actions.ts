"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/utils/supabase/server";
import type { NewChildInput } from "@/lib/child-input";
import { getCurrentUserContext, isStaffRole } from "@/lib/data/current-user";

export type CreateChildResult = { ok: true } | { ok: false; error: string };

function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Staff-only insert (enforced by the children_staff_write RLS policy).
export async function createChild(input: NewChildInput): Promise<CreateChildResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede agregar niños" };
  }

  const fullName = input.fullName?.trim() ?? "";
  if (!fullName) return { ok: false, error: "El nombre completo es obligatorio" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    return { ok: false, error: "Fecha de nacimiento inválida" };
  }
  if (!input.roomId) return { ok: false, error: "La sala es obligatoria" };

  const allergyTags = (input.allergyTags ?? [])
    .map((tag) => String(tag).trim().toLowerCase())
    .filter((tag) => /^[a-z]+$/.test(tag))
    .slice(0, 10);

  const supabase = await createServerClient();
  const { error } = await supabase.from("children").insert({
    room_id: input.roomId,
    full_name: fullName.slice(0, 120),
    birth_date: input.birthDate,
    enrolled_at: todayIsoDate(),
    medical_notes: input.medicalNotes?.trim() ? input.medicalNotes.trim().slice(0, 500) : null,
    allergy_tags: allergyTags,
    photo_consent: true,
    status: "active",
  });

  if (error) {
    return { ok: false, error: `No se pudo guardar el niño: ${error.message}` };
  }

  revalidatePath("/kids");
  return { ok: true };
}
