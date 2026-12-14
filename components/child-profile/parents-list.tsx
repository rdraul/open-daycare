import { PlusIcon } from "@/components/icons";
import { ParentItem } from "@/components/child-profile/parent-item";
import type { Parent } from "@/lib/mock-data";

interface ParentsListProps {
  parents: Parent[];
  onLinkClick?: () => void;
  onResendInvitation?: (invitationId: string) => void;
}

export function ParentsList({ parents, onLinkClick, onResendInvitation }: ParentsListProps) {
  return (
    <div className="rounded-[16px] border border-line bg-surface p-[16px] px-[18px]">
      <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
        PADRES VINCULADOS
      </div>
      <div className="flex flex-col gap-[14px]">
        {parents.map((parent) => (
          <ParentItem key={parent.id} parent={parent} onResendInvitation={onResendInvitation} />
        ))}
        {onLinkClick && (
          <button
            type="button"
            onClick={onLinkClick}
            className="flex items-center gap-[12px] pt-0 pb-0 text-left w-full"
          >
            <span
              className="flex h-[40px] w-[40px] flex-none items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]"
            >
              <PlusIcon />
            </span>
            <span className="text-[14.5px] font-extrabold text-[#C5503A]">
              Vincular otro padre
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
