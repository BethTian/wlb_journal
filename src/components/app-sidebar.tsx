"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  Target,
  CheckSquare,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "To-Do", href: "/todo", icon: CheckSquare },
  { name: "Journal", href: "/journal", icon: BookOpenText },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Projects", href: "/projects", icon: FolderKanban },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <nav className="mt-6 space-y-2">
      {navigation.map(({ name, href, icon: Icon }) => {
        const active = pathname === href;

        return (
          <Link
            key={name}
            href={href}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              active
                ? "bg-[var(--color-card-alt)] text-[var(--color-foreground)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-card-alt)] hover:text-[var(--color-foreground)]"
            }`}
          >
            <Icon size={18} />
            <span>{name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
