"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NinosGrid } from "@/components/ninos/ninos-grid";
import { NinosHeader } from "@/components/ninos/ninos-header";
import { NinosSearch } from "@/components/ninos/ninos-search";
import { RoomDivider } from "@/components/ninos/room-divider";
import { AddChildModal } from "@/components/ninos/add-child-modal";
import { createChild } from "@/app/kids/actions";
import type { NewChildInput } from "@/lib/child-input";
import type { DbRoom, RoomSection } from "@/lib/data/children";

interface KidsBoardProps {
  rooms: DbRoom[];
  sections: RoomSection[];
  canManage: boolean;
}

function normalizeForSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function KidsBoard({ rooms, sections, canManage }: KidsBoardProps) {
  const router = useRouter();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = normalizeForSearch(searchQuery.trim());
  const visibleSections = sections
    .map((section) => ({
      room: section.room,
      children: normalizedQuery
        ? section.children.filter((child) => normalizeForSearch(child.name).includes(normalizedQuery))
        : section.children,
    }))
    .filter(
      (section) =>
        (normalizedQuery === "" || section.children.length > 0) &&
        // Parents only see rooms holding their own linked children.
        (canManage || section.children.length > 0),
    );
  const hasNoMatches = normalizedQuery !== "" && visibleSections.length === 0;

  async function handleAddChild(input: NewChildInput) {
    const result = await createChild(input);
    if (!result.ok) throw new Error(result.error);
    router.refresh();
  }

  // AppShell is rendered by the server page (it reads session cookies);
  // this client board is passed as its child.
  return (
      <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
        <NinosHeader
          canManage={canManage}
          onAddClick={canManage ? () => setIsAddOpen(true) : undefined}
        />
        {canManage && <NinosSearch value={searchQuery} onChange={setSearchQuery} />}

        {hasNoMatches ? (
          <p className="rounded-[18px] border border-line bg-surface px-[22px] py-5 text-[14.5px] text-muted">
            Sin resultados para “{searchQuery.trim()}”.
          </p>
        ) : visibleSections.length === 0 ? (
          <p className="rounded-[18px] border border-line bg-surface px-[22px] py-5 text-[14.5px] text-muted">
            {canManage
              ? "Todavía no hay salas en esta guardería."
              : "Todavía no tenés hijos vinculados. Cuando la guardería vincule a tu familia, vas a ver a tus hijos acá."}
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            {visibleSections.map((section) => (
              <section key={section.room.id}>
                <RoomDivider
                  roomLabel={`SALA ${section.room.name.toUpperCase()}`}
                  childrenCount={section.children.length}
                />
                {section.children.length > 0 ? (
                  <NinosGrid kids={section.children} />
                ) : (
                  <p className="text-[13.5px] text-faint">
                    Sin niños en esta sala todavía.
                  </p>
                )}
              </section>
            ))}
          </div>
        )}

        {canManage && (
          <AddChildModal
            open={isAddOpen}
            rooms={rooms}
            onClose={() => setIsAddOpen(false)}
            onAdd={handleAddChild}
          />
        )}
      </div>
  );
}
