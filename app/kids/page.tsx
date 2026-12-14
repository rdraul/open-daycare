import { AppShell } from "@/components/layout/app-shell";
import { KidsBoard } from "@/app/kids/kids-board";
import { getKidsBoardData } from "@/lib/data/children";
import { isStaffRole } from "@/lib/data/current-user";

// Session- and clock-dependent: render blocking at request time (Next 16).
export const instant = false;

// Real data: rooms + active children of the signed-in user's daycare (RLS).
export default async function NinosPage() {
  const data = await getKidsBoardData();

  if (!data) {
    return (
      <AppShell roomShortName="Soles">
        <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
          <p className="text-[14.5px] text-muted">
            Iniciá sesión con una cuenta vinculada a una guardería para ver los niños.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell roomShortName={data.rooms[0]?.name ?? "Soles"} activePath="/kids">
      <KidsBoard
        rooms={data.rooms}
        sections={data.sections}
        canManage={isStaffRole(data.context.role)}
      />
    </AppShell>
  );
}
