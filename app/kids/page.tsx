import { AppShell } from "@/components/layout/app-shell";
import { NinosGrid } from "@/components/ninos/ninos-grid";
import { NinosHeader } from "@/components/ninos/ninos-header";
import { NinosSearch } from "@/components/ninos/ninos-search";
import { RoomDivider } from "@/components/ninos/room-divider";
import { ninosPageData } from "@/lib/mock-data";

export default function NinosPage() {
  return (
    <AppShell
      roomShortName={ninosPageData.roomLabel}
      currentUser={{
        name: "Caro Giménez",
        role: "Maestra",
        initials: "C",
      }}
    >
      <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
        <NinosHeader />
        <NinosSearch />
        <RoomDivider
          roomLabel={ninosPageData.roomLabel}
          childrenCount={ninosPageData.childrenCount}
        />
        <NinosGrid kids={ninosPageData.children} />
      </div>
    </AppShell>
  );
}
