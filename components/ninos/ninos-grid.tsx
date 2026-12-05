import { KidCard } from "@/components/ninos/kid-card";
import type { Child } from "@/lib/mock-data";

interface NinosGridProps {
  kids: Child[];
}

export function NinosGrid({ kids }: NinosGridProps) {
  return (
    <div className="grid grid-cols-2 gap-[14px]">
      {kids.map((child) => (
        <KidCard key={child.id} child={child} />
      ))}
    </div>
  );
}
