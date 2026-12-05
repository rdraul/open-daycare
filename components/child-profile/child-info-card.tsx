interface ChildInfoRow {
  label: string;
  value: string;
}

interface ChildInfoCardProps {
  rows: ChildInfoRow[];
}

export function ChildInfoCard({ rows }: ChildInfoCardProps) {
  return (
    <div className="rounded-[16px] border border-line bg-surface overflow-hidden">
      {rows.map((row, index) => (
        <div
          key={index}
          className={`flex justify-between items-center px-[18px] py-[15px] border-b line-[#F0E6D8] ${
            index === rows.length - 1 ? "border-b-0" : ""
          }`}
        >
          <span className="text-[14.5px] text-muted">{row.label}</span>
          <span className="text-[14.5px] font-extrabold text-ink">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}
