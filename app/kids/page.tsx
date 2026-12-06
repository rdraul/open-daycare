"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { NinosGrid } from "@/components/ninos/ninos-grid";
import { NinosHeader } from "@/components/ninos/ninos-header";
import { NinosSearch } from "@/components/ninos/ninos-search";
import { RoomDivider } from "@/components/ninos/room-divider";
import { AddChildModal } from "@/components/ninos/add-child-modal";
import { ninosPageData } from "@/lib/mock-data";
import type { Child } from "@/lib/mock-data";

export default function NinosPage() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [children, setChildren] = useState<Child[]>(ninosPageData.children);

  const handleAddChild = (newChild: Omit<Child, "id">) => {
    const child: Child = {
      ...newChild,
      id: `child-${Date.now()}`,
    };
    setChildren((prev) => [...prev, child]);
    setIsAddOpen(false);
  };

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
        <NinosHeader onAddClick={() => setIsAddOpen(true)} />
        <NinosSearch />
        <RoomDivider
          roomLabel={ninosPageData.roomLabel}
          childrenCount={ninosPageData.childrenCount}
        />
        <NinosGrid kids={children} />
        <AddChildModal
          open={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onAdd={handleAddChild}
        />
      </div>
    </AppShell>
  );
}
