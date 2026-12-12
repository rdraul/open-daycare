// Server-only Resend client (plain fetch, no extra dependency).
// Returns a result object instead of throwing so callers can still
// persist the invitation and surface a "code ready but email failed" state.

export interface InvitationEmailInput {
  to: string;
  code: string;
  kidName: string;
  acceptUrl: string;
}

export type SendEmailResult = { ok: true } | { ok: false; error: string };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendInvitationEmail(
  input: InvitationEmailInput,
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY no está configurada" };
  }

  const from = process.env.RESEND_FROM ?? "OpenDayCare <onboarding@resend.dev>";
  const kidName = escapeHtml(input.kidName);
  const acceptUrl = escapeHtml(input.acceptUrl);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: `Te invitaron a OpenDayCare — código ${input.code}`,
        html: `
          <p>Hola,</p>
          <p>Te invitaron a seguir el día de <strong>${kidName}</strong> en OpenDayCare.</p>
          <p>Tu código de invitación es:</p>
          <p style="font-size:24px;font-weight:bold;letter-spacing:4px;">${escapeHtml(input.code)}</p>
          <p><a href="${acceptUrl}">Activá tu cuenta</a> (válido por 7 días).</p>
        `,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return { ok: false, error: `Resend respondió ${response.status}: ${detail.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Error de red al enviar el correo",
    };
  }
}
