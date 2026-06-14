"use client";

import { BookOpenText, Heart, Lightbulb, NotebookPen, Pencil, Search, Trash2, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteJournalEntryAction } from "@/app/journal/actions";
import { DashboardCard } from "@/components/dashboard-card";
import {
  JournalWorkspace,
  type JournalWorkspaceEntry,
  type JournalWorkspaceProject,
} from "@/components/journal-workspace";

const entryTypes = [
  { label: "All entries", value: "ALL", icon: BookOpenText },
  { label: "Academic", value: "ACADEMIC", icon: NotebookPen },
  { label: "Life", value: "LIFE", icon: BookOpenText },
  { label: "Emotion", value: "EMOTION", icon: Heart },
  { label: "Free thoughts", value: "FREE_THOUGHT", icon: Lightbulb },
] as const;

type EntryFilter = (typeof entryTypes)[number]["value"];

type JournalBoardProps = {
  entries: JournalWorkspaceEntry[];
  projects: JournalWorkspaceProject[];
};

export function JournalBoard({ entries, projects }: JournalBoardProps) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<EntryFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalWorkspaceEntry | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const filteredEntries = useMemo(() => {
    if (activeFilter === "ALL") {
      return entries;
    }

    return entries.filter((entry) => entry.entryType === activeFilter);
  }, [activeFilter, entries]);

  const visibleEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return filteredEntries;
    }

    return filteredEntries.filter((entry) => {
      const haystacks = [
        entry.title ?? "",
        entry.content,
        entry.projectTitle ?? "",
        entry.entryType.replaceAll("_", " "),
      ];

      return haystacks.some((value) => value.toLowerCase().includes(normalizedQuery));
    });
  }, [filteredEntries, searchQuery]);

  const activeFilterLabel =
    entryTypes.find((item) => item.value === activeFilter)?.label ?? "All entries";
  const entriesHeading =
    activeFilter === "ALL" ? "Your Entries" : `${activeFilterLabel} Entries`;

  function deleteEntry(entryId: string) {
    startDeleteTransition(async () => {
      await deleteJournalEntryAction(entryId);
      if (selectedEntry?.id === entryId) {
        setSelectedEntry(null);
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.42fr_0.58fr] items-stretch">
        <DashboardCard className="h-full" title="Entry Types" eyebrow="Categories">
          <div className="grid gap-3">
            {entryTypes.map(({ label, value, icon: Icon }) => {
              const isActive = activeFilter === value;

              return (
                <button
                  key={value}
                  className={`flex w-full items-center gap-3 rounded-[1.5rem] px-4 py-4 text-left transition ${
                    isActive
                      ? "bg-[var(--color-foreground)] text-[var(--color-surface)]"
                      : "bg-[var(--color-card-alt)] text-[var(--color-foreground)] hover:bg-[var(--color-border)]"
                  }`}
                  onClick={() => setActiveFilter(value)}
                  type="button"
                >
                  <Icon
                    size={18}
                    className={isActive ? "text-[var(--color-surface)]" : "text-[var(--color-accent)]"}
                  />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              );
            })}
          </div>
        </DashboardCard>

        <DashboardCard
          className="h-full"
          title={entriesHeading}
          eyebrow="Latest writing"
          actions={
            isSearchOpen ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  className="w-56 rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-2 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Find a thought"
                  value={searchQuery}
                />
                <button
                  className="rounded-full bg-[var(--color-card-alt)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                  type="button"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <button
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-3 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
                onClick={() => setIsSearchOpen(true)}
                type="button"
              >
                <Search size={15} />
                Find a thought
              </button>
            )
          }
        >
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {visibleEntries.length > 0 ? (
              visibleEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                        <span>{entry.entryType.replaceAll("_", " ")}</span>
                        <span className="text-[var(--color-muted)]">·</span>
                        <span>{new Date(entry.entryDate).toLocaleDateString()}</span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-[var(--color-foreground)]">
                      {entry.title || "Untitled entry"}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-[var(--color-muted)]">
                        <span className="rounded-full bg-[var(--color-card)] px-3 py-1">
                          {entry.category}
                        </span>
                        {entry.projectTitle ? (
                          <span className="rounded-full bg-[var(--color-card)] px-3 py-1">
                            Project · {entry.projectTitle}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                        onClick={() => setSelectedEntry(entry)}
                        type="button"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60"
                        disabled={isDeleting}
                        onClick={() => deleteEntry(entry.id)}
                        type="button"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4 text-sm leading-7 text-[var(--color-muted)]">
                No entries match this filter yet.
              </div>
            )}
          </div>
        </DashboardCard>
      </div>

      <JournalWorkspace
        key={selectedEntry?.id ?? "new-entry"}
        entryToEdit={selectedEntry}
        onEntryHandled={() => setSelectedEntry(null)}
        projects={projects}
      />
    </div>
  );
}
