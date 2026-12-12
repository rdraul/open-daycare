"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/utils/supabase/server";
import { getCurrentUserContext } from "@/lib/data/current-user";
import { sendInvitationEmail } from "@/lib/resend";
import { isValidEmail } from "@/lib/mock-data";
import type { NewInvitationInput, RelationshipType } from "@/lib/invitation-input";

export type CreateInvitationResult =
  | { ok: true; code: string; emailSent: boolean }
  | { ok: false; error: string };

export type ResendInvitationResult = { ok: true } | { ok: false; error: string };

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;
const EXPIRY_DAYS = 7;

function generateInvitationCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return code;
}

function expiryFromNow(): string {
  return new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

async function buildAcceptUrl(code: string): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return `${configured.replace(/\/$/, "")}/auth/activate-account?code=${code}`;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}/auth/activate-account?code=${code}`;
}

function isStaffRole(role: string | undefined): boolean {
  return role === "staff" || role === "admin";
}

// Staff invites a parent: persists the invitation and emails the code.
// The invitation is created even if the email fails (code is returned so
// staff can share it through another channel).
export async function createInvitation(
  childId: string,
  input: NewInvitationInput,
): Promise<CreateInvitationResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede invitar familias" };
  }

  const fullName = input.fullName?.trim() ?? "";
  const email = (input.email?.trim() ?? "").toLowerCase();
  const relationship: RelationshipType | undefined = (["father", "mother", "guardian"] as const).includes(
    input.relationship,
  )
    ? input.relationship
    : undefined;

  if (!fullName) return { ok: false, error: "El nombre del padre/madre es obligatorio" };
  if (!isValidEmail(email)) return { ok: false, error: "Ingresa un email válido" };
  if (!relationship) return { ok: false, error: "El parentesco es obligatorio" };

  const supabase = await createServerClient();
  const { data: child } = await supabase
    .from("children")
    .select("id, full_name")
    .eq("id", childId)
    .single();
  if (!child) return { ok: false, error: "No se encontró el niño en tu guardería" };

  let code = generateInvitationCode();
  let insertedId: string | null = null;
  for (let attempt = 0; attempt < 3 && !insertedId; attempt++) {
    const { data, error } = await supabase
      .from("invitations")
      .insert({
        child_id: childId,
        invited_by: context.userId,
        full_name: fullName.slice(0, 120),
        email,
        relationship,
        code,
        status: "pending",
        expires_at: expiryFromNow(),
      })
      .select("id")
      .single();
    if (!error && data) {
      insertedId = data.id as string;
    } else if (error && !/duplicate|unique/i.test(error.message)) {
      return { ok: false, error: `No se pudo crear la invitación: ${error.message}` };
    } else {
      code = generateInvitationCode();
    }
  }
  if (!insertedId) return { ok: false, error: "No se pudo generar un código único" };

  const emailResult = await sendInvitationEmail({
    to: email,
    code,
    kidName: child.full_name as string,
    acceptUrl: await buildAcceptUrl(code),
  });

  revalidatePath("/kids-profile");
  return { ok: true, code, emailSent: emailResult.ok };
}

export interface UpsertDailySummaryInput {
  mealsCount: number;
  sleepMinutes: number;
  activitiesCount: number;
  mood: string | null;
  highlight: string | null;
}

export type UpsertDailySummaryResult = { ok: true } | { ok: false; error: string };

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

// Staff upserts today's summary for a child (unique child+date in DB).
export async function upsertDailySummary(
  childId: string,
  input: UpsertDailySummaryInput,
): Promise<UpsertDailySummaryResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede cargar el resumen" };
  }

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const supabase = await createServerClient();
  const { error } = await supabase.from("daily_summaries").upsert(
    {
      child_id: childId,
      date: todayIso,
      meals_count: clampInt(input.mealsCount, 0, 20),
      sleep_minutes: clampInt(input.sleepMinutes, 0, 1440),
      activities_count: clampInt(input.activitiesCount, 0, 50),
      mood: input.mood?.trim() ? input.mood.trim().slice(0, 200) : null,
      highlight: input.highlight?.trim() ? input.highlight.trim().slice(0, 300) : null,
    },
    { onConflict: "child_id,date" },
  );
  if (error) return { ok: false, error: error.message };

  revalidatePath("/kids-profile");
  return { ok: true };
}

// Staff re-sends a pending invitation: extends validity 7 days and re-emails.
export async function resendInvitation(invitationId: string): Promise<ResendInvitationResult> {
  const context = await getCurrentUserContext();
  if (!context || !isStaffRole(context.role)) {
    return { ok: false, error: "Solo el personal de la guardería puede reenviar invitaciones" };
  }

  const supabase = await createServerClient();
  const { data: invitation } = await supabase
    .from("invitations")
    .select("id, email, code, status, child_id, children(full_name)")
    .eq("id", invitationId)
    .single();
  if (!invitation) return { ok: false, error: "Invitación no encontrada" };
  if (invitation.status !== "pending") {
    return { ok: false, error: "Esta invitación ya no está pendiente" };
  }

  const { error: updateError } = await supabase
    .from("invitations")
    .update({ expires_at: expiryFromNow(), status: "pending" })
    .eq("id", invitationId);
  if (updateError) return { ok: false, error: updateError.message };

  const child = invitation.children as unknown as { full_name: string } | null;
  const emailResult = await sendInvitationEmail({
    to: invitation.email as string,
    code: invitation.code as string,
    kidName: child?.full_name ?? "tu hijo",
    acceptUrl: await buildAcceptUrl(invitation.code as string),
  });
  if (!emailResult.ok) return { ok: false, error: emailResult.error };

  revalidatePath("/kids-profile");
  return { ok: true };
}
