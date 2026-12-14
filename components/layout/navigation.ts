import {
  AccountIcon,
  ChildrenIcon,
  HomeIcon,
  PlusIcon,
} from "@/components/icons";
import type { ComponentType } from "react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

// Single source for the nav shown in the shell (desktop sidebar and mobile
// bottom bar), resolved from the DB role — never from Auth session metadata.
export function getNavigationItems(isStaff: boolean): NavigationItem[] {
  return [
    { label: "Feed", href: "/", icon: HomeIcon },
    {
      label: isStaff ? "Niños" : "Mis hijos",
      href: "/kids",
      icon: ChildrenIcon,
    },
    ...(isStaff
      ? [
          {
            label: "Nueva publicación",
            href: "/?new=1",
            icon: PlusIcon,
          } satisfies NavigationItem,
        ]
      : []),
    { label: "Mi cuenta", href: "/account", icon: AccountIcon },
  ];
}
