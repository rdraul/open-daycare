import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import type { ChildProfileData } from "@/lib/mock-data";

interface ChildProfileHeaderProps {
  data: ChildProfileData;
}

export function ChildProfileHeader({ data }: ChildProfileHeaderProps) {
  return (
    <>
      <Link
        href="/kids"
        className="flex items-center gap-[7px] mb-[20px] text-[14px] font-bold text-muted"
      >
        <ArrowLeftIcon />
        Volver a Niños
      </Link>
      <div className="flex gap-[26px] items-start flex-wrap">
        <div className="flex-1 min-w-[300px] flex flex-col gap-[18px]">
          <div className="flex items-center gap-[18px]">
            <div
              className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full font-display text-[34px] font-semibold"
              style={{
                backgroundColor: data.child.avatarBg,
                color: data.child.avatarText,
              }}
            >
              {data.child.initials}
            </div>
            <div className="flex-1">
              <h1 className="m-0 font-display text-[28px] font-semibold text-ink">
                {data.child.name}
              </h1>
              <p className="mt-[3px] text-[15px] text-muted">
                {data.child.age} años · {data.room}
              </p>
            </div>
            <a
              href="#"
              className="border-[1.5px] border-line bg-surface text-[14px] font-bold text-muted px-[16px] py-[9px] rounded-[12px]"
            >
              Editar
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
