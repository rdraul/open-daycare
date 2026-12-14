import { PlusIcon } from "@/components/icons";

interface NinosHeaderProps {
  canManage?: boolean;
  onAddClick?: () => void;
}

export function NinosHeader({ canManage = true, onAddClick }: NinosHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-[16px] mb-[22px]">
      <div>
        <div className="mb-[4px] text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
          {canManage ? "GESTIÓN" : "FAMILIA"}
        </div>
        <h1 className="m-0 font-display text-[30px] font-semibold text-ink">
          {canManage ? "Niños" : "Mis hijos"}
        </h1>
      </div>
      {canManage && onAddClick && (
        <button
          onClick={onAddClick}
          className="flex items-center gap-[8px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)]"
        >
          <PlusIcon />
          Agregar niño
        </button>
      )}
    </div>
  );
}
