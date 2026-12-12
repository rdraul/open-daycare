import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { ProfileBoard } from "@/app/kids-profile/profile-board";
import { getChildProfile } from "@/lib/data/child-profile";
import { getCurrentUserContext } from "@/lib/data/current-user";

// Real data: child by ?id= + linked parents + pending invitations (RLS).
export const instant = false;

interface KidsProfilePageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function PerfilNinoPage({ searchParams }: KidsProfilePageProps) {
  const { id } = await searchParams;
  const bundle = id ? await getChildProfile(id) : null;

  if (!bundle) {
    return (
      <AppShell roomShortName="Soles">
        <div className="mx-auto w-full max-w-[820px] px-4 pt-[34px] pb-20 sm:px-10">
          <p className="text-[14.5px] text-muted">
            No se encontró el niño.{" "}
            <Link href="/kids" className="font-extrabold text-[#C5503A]">
              Volver a Niños
            </Link>
          </p>
        </div>
      </AppShell>
    );
  }

  const context = await getCurrentUserContext();
  const canEditSummary = context?.role === "staff" || context?.role === "admin";

  return (
    <AppShell roomShortName={bundle.data.room}>
      <ProfileBoard data={bundle.data} canEditSummary={canEditSummary} />
    </AppShell>
  );
}
