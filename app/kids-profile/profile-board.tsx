"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChildAllergiesCard } from "@/components/child-profile/child-allergies-card";
import { ChildInfoCard } from "@/components/child-profile/child-info-card";
import { ChildProfileHeader } from "@/components/child-profile/child-profile-header";
import { ParentsList } from "@/components/child-profile/parents-list";
import { ResumenDiaButton } from "@/components/child-profile/resumen-dia-button";
import { LinkParentModal } from "@/components/ninos/link-parent-modal";
import { createInvitation, resendInvitation } from "@/app/kids-profile/actions";
import type { NewInvitationInput } from "@/lib/invitation-input";
import type { ChildProfileData } from "@/lib/mock-data";

interface ProfileBoardProps {
  data: ChildProfileData;
  isStaff: boolean;
}

// AppShell is rendered by the server page; this board is its client child.
export function ProfileBoard({ data, isStaff }: ProfileBoardProps) {
  const canEditSummary = isStaff;
  const router = useRouter();
  const [showLinkParent, setShowLinkParent] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleLinkParent(input: NewInvitationInput) {
    const result = await createInvitation(data.child.id, input);
    if (!result.ok) throw new Error(result.error);
    router.refresh();
    return { code: result.code, emailSent: result.emailSent };
  }

  async function handleResendInvitation(invitationId: string) {
    setActionError(null);
    const result = await resendInvitation(invitationId);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[820px] px-4 pt-[34px] pb-20 sm:px-10">
        <ChildProfileHeader data={data} />
        {actionError && (
          <p className="mb-4 text-[13px] font-extrabold text-red-600">{actionError}</p>
        )}
        <div className="flex gap-[26px] items-start flex-wrap">
          <div className="flex-1 min-w-[300px] flex flex-col gap-[18px]">
            <ChildAllergiesCard title={data.allergiesTitle} body={data.allergiesBody} />
            <ChildInfoCard
              rows={[
                { label: "Fecha de nacimiento", value: data.birthdate },
                { label: "Sala", value: data.room },
                { label: "Ingreso", value: data.entryDate },
              ]}
            />
          </div>
          <div className="w-[300px] flex-none flex flex-col gap-[14px]">
            <ResumenDiaButton
              summary={data.dailySummary ?? null}
              childName={data.child.name}
              childId={data.child.id}
              canEdit={canEditSummary}
            />
            <ParentsList
              parents={data.parents}
              onLinkClick={isStaff ? () => setShowLinkParent(true) : undefined}
              onResendInvitation={
                isStaff
                  ? (invitationId) => void handleResendInvitation(invitationId)
                  : undefined
              }
            />
          </div>
        </div>
      </div>
      {isStaff && (
        <LinkParentModal
          open={showLinkParent}
          kidName={data.child.name}
          onClose={() => setShowLinkParent(false)}
          onLink={handleLinkParent}
        />
      )}
    </>
  );
}
