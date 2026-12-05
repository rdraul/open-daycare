interface RoomDividerProps {
  roomLabel: string;
  childrenCount: number;
}

export function RoomDivider({
  roomLabel,
  childrenCount,
}: RoomDividerProps) {
  return (
    <div className="flex items-center gap-[12px] mb-[14px]">
      <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-ink">
        {roomLabel}
      </span>
      <span className="text-[13px] text-faint">
        {childrenCount} niños
      </span>
      <span className="flex-1 h-[1px] bg-[#E7DAC8]" />
    </div>
  );
}
