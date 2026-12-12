import { SearchIcon } from "@/components/icons";

interface NinosSearchProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
}

export function NinosSearch({ placeholder = "Buscar niño…", value, onChange }: NinosSearchProps) {
  return (
    <div className="flex items-center gap-[11px] rounded-[14px] border border-line bg-surface px-[16px] py-[12px] mb-[22px]">
      <SearchIcon />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="flex-1 border-none bg-none text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
      />
    </div>
  );
}
