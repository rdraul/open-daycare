import { AlertTriangleIcon } from "@/components/icons";

interface ChildAllergiesCardProps {
  title: string;
  body: string;
}

export function ChildAllergiesCard({
  title,
  body,
}: ChildAllergiesCardProps) {
  return (
    <div className="flex gap-[14px] rounded-[16px] bg-[#FBDAD6] p-[16px] px-[18px]">
      <div className="flex h-[40px] w-[40px] flex-none items-center justify-center rounded-[11px] bg-[#F4A8A0] text-white">
        <AlertTriangleIcon />
      </div>
      <div>
        <div className="mb-[2px] text-[15px] font-extrabold text-[#C5413A]">
          {title}
        </div>
        <div className="text-[14.5px] leading-[1.5] text-[#B25249]">{body}</div>
      </div>
    </div>
  );
}
