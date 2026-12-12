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
}

export function KidsBoard({ rooms, sections }: KidsBoardProps) {
  const router = useRouter();
  const [isAddOpen, setIsAddOpen] = useState(false);

  async function handleAddChild(input: NewChildInput) {
    const result = await createChild(input);
    if (!result.ok) throw new Error(result.error);
    router.refresh();
  }

  // AppShell is rendered by the server page (it reads session cookies);
  // this client board is passed as its child.
  return (
      <div className="mx-auto w-full max-w-[880px] px-4 pt-[34px] pb-20 sm:px-10">
        <NinosHeader onAddClick={() => setIsAddOpen(true)} />
        <NinosSearch />

        {sections.length === 0 ? (
          <p className="rounded-[18px] border border-line bg-surface px-[22px] py-5 text-[14.5px] text-muted">
            Todavía no hay salas en esta guardería.
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            {sections.map((section) => (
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

        <AddChildModal
          open={isAddOpen}
          rooms={rooms}
          onClose={() => setIsAddOpen(false)}
          onAdd={handleAddChild}
        />
      </div>
  );
}
