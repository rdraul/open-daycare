"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ChildAllergiesCard } from "@/components/child-profile/child-allergies-card";
import { ChildInfoCard } from "@/components/child-profile/child-info-card";
import { ChildProfileHeader } from "@/components/child-profile/child-profile-header";
import { ParentsList } from "@/components/child-profile/parents-list";
import { ResumenDiaButton } from "@/components/child-profile/resumen-dia-button";
import { LinkParentModal } from "@/components/ninos/link-parent-modal";
import { childProfileData } from "@/lib/mock-data";
import type { Parent } from "@/lib/mock-data";

export default function PerfilNinoPage() {
  const [showLinkParent, setShowLinkParent] = useState(false);
  const [parents, setParents] = useState<Parent[]>(childProfileData.parents);

  const handleLinkParent = (parent: Parent) => {
    setParents((prev) => [...prev, parent]);
    setShowLinkParent(false);
  };

  return (
    <AppShell
      roomShortName={childProfileData.room}
      currentUser={{
        name: "Caro Giménez",
        role: "Maestra",
        initials: "C",
      }}
    >
      <div className="mx-auto w-full max-w-[820px] px-4 pt-[34px] pb-20 sm:px-10">
        <ChildProfileHeader data={childProfileData} />
        <div className="flex gap-[26px] items-start flex-wrap">
          <div className="flex-1 min-w-[300px] flex flex-col gap-[18px]">
            <ChildAllergiesCard
              title={childProfileData.allergiesTitle}
              body={childProfileData.allergiesBody}
            />
            <ChildInfoCard
              rows={[
                { label: "Fecha de nacimiento", value: childProfileData.birthdate },
                { label: "Sala", value: childProfileData.room },
                { label: "Ingreso", value: childProfileData.entryDate },
              ]}
            />
          </div>
          <div className="w-[300px] flex-none flex flex-col gap-[14px]">
            <ResumenDiaButton />
            <ParentsList parents={parents} onLinkClick={() => setShowLinkParent(true)} />
          </div>
        </div>
      </div>
      <LinkParentModal
        open={showLinkParent}
        kidName={childProfileData.child.name}
        onClose={() => setShowLinkParent(false)}
        onLink={handleLinkParent}
      />
    </AppShell>
  );
}