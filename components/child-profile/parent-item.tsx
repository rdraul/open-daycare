import type { Parent } from "@/lib/mock-data";

interface ParentItemProps {
  parent: Parent;
  onResendInvitation?: (invitationId: string) => void;
}

export function ParentItem({ parent, onResendInvitation }: ParentItemProps) {
  const statusConfig: Record<
    Parent["status"],
    { bg: string; color: string; label: string }
  > = {
    activa: { bg: "#CFEBD8", color: "#3E9B6C", label: "ACTIVA" },
    pendiente: { bg: "#F7E7A6", color: "#9A7B1E", label: "PENDIENTE" },
  };

  const config = statusConfig[parent.status];

  return (
    <div className="flex items-center gap-[12px]">
      <div
        className="flex h-[40px] w-[40px] flex-none items-center justify-center rounded-full font-display text-[16px] font-semibold text-white"
        style={{ backgroundColor: "#C9B6E8" }}
      >
        {parent.initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-extrabold text-ink">
          {parent.name}
        </div>
        <div className="text-[12.5px] text-faint">
          {parent.role} ·
          {parent.status === "activa" ? "activa" : "invitación enviada"}
        </div>
        {parent.invitationId && onResendInvitation && (
          <button
            type="button"
            onClick={() => onResendInvitation(parent.invitationId!)}
            className="block text-[12px] font-extrabold text-[#C5503A] hover:underline"
          >
            Reenviar invitación
          </button>
        )}
      </div>
      <span
        className="flex-none text-[10.5px] font-extrabold rounded-[999px] px-[9px] py-[4px]"
        style={{ backgroundColor: config.bg, color: config.color }}
      >
        {config.label}
      </span>
    </div>
  );
}
