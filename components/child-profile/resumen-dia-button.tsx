import { SunIcon } from "@/components/icons";

export function ResumenDiaButton() {
  return (
    <a
      href="#"
      className="flex items-center justify-center gap-[9px] rounded-[14px] bg-ink p-[13px] text-[15px] font-extrabold text-white"
    >
      <SunIcon />
      Resumen del día
    </a>
  );
}
