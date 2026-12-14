import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { ProfileBoard } from "@/app/kids-profile/profile-board";
import { getChildProfile } from "@/lib/data/child-profile";
import { getCurrentUserContext, isStaffRole } from "@/lib/data/current-user";

// Real data: child by ?id= + linked parents + pending invitations (RLS).
export const instant = false;

interface KidsProfilePageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function PerfilNinoPage({ searchParams }: KidsProfilePageProps) {
  const { id } = await searchParams;
  const context = await getCurrentUserContext();
  const isStaff = isStaffRole(context?.role);
  const bundle = id ? await getChildProfile(id) : null;

  if (!bundle) {
    return (
      <AppShell roomShortName="Soles" activePath="/kids-profile">
        <div className="mx-auto w-full max-w-[820px] px-4 pt-[34px] pb-20 sm:px-10">
          <p className="text-[14.5px] text-muted">
            No se encontró el niño.{" "}
            <Link href="/kids" className="font-extrabold text-[#C5503A]">
              Volver a {isStaff ? "Niños" : "Mis hijos"}
            </Link>
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell roomShortName={bundle.data.room} activePath="/kids-profile">
      <ProfileBoard data={bundle.data} isStaff={isStaff} />
    </AppShell>
  );
}
