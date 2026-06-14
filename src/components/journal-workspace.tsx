"use client";

import { useRef, useState, useTransition } from "react";
import {
  Bold,
  Code2,
  Expand,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListChecks,
  Minimize2,
  Quote,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  saveJournalEntryAction,
  type JournalActionState,
} from "@/app/journal/actions";

export type JournalWorkspaceEntry = {
  id: string;
  title: string | null;
  content: string;
  category: "LIFE" | "ACADEMIC";
  entryType: "LIFE" | "ACADEMIC" | "EMOTION" | "FREE_THOUGHT";
  entryDate: string;
  projectTitle: string | null;
  projectId: string | null;
};

export type JournalWorkspaceProject = {
  id: string;
  title: string;
};

type JournalWorkspaceProps = {
  projects: JournalWorkspaceProject[];
  entryToEdit?: JournalWorkspaceEntry | null;
  onEntryHandled?: () => void;
};

function blankForm() {
  return {
    entryId: "",
    title: "",
    content: "",
    category: "LIFE",
    entryType: "FREE_THOUGHT",
    projectId: "",
  };
}

function formFromEntry(entry: JournalWorkspaceEntry | null) {
  if (!entry) {
    return blankForm();
  }

  return {
    entryId: entry.id,
    title: entry.title ?? "",
    content: entry.content,
    category: entry.category,
    entryType: entry.entryType,
    projectId: entry.projectId ?? "",
  };
}

const markdownShortcuts = [
  { label: "Heading 1", example: "# Title" },
  { label: "Heading 2", example: "## Section" },
  { label: "Bold", example: "**important**" },
  { label: "Italic", example: "*reflection*" },
  { label: "Bullet list", example: "- first point" },
  { label: "Checklist", example: "- [ ] next step" },
  { label: "Quote", example: "> advisor feedback" },
  { label: "Code", example: "`method_name`" },
  { label: "Link", example: "[paper](https://example.com)" },
] as const;

export function JournalWorkspace({
  projects,
  entryToEdit = null,
  onEntryHandled,
}: JournalWorkspaceProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(Boolean(entryToEdit));
  const [isSaving, startSaveTransition] = useTransition();
  const [formError, setFormError] = useState<string | undefined>();
  const [formValues, setFormValues] = useState(() => formFromEntry(entryToEdit));
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  function updateContent(nextContent: string, selectionStart?: number, selectionEnd?: number) {
    setFormValues((current) => ({
      ...current,
      content: nextContent,
    }));

    requestAnimationFrame(() => {
      if (!contentRef.current || selectionStart === undefined || selectionEnd === undefined) {
        return;
      }

      contentRef.current.focus();
      contentRef.current.setSelectionRange(selectionStart, selectionEnd);
    });
  }

  function wrapSelection(before: string, after = before, placeholder = "text") {
    const textarea = contentRef.current;
    if (!textarea) {
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formValues.content.slice(start, end) || placeholder;
    const nextContent =
      formValues.content.slice(0, start) +
      before +
      selectedText +
      after +
      formValues.content.slice(end);

    updateContent(nextContent, start + before.length, start + before.length + selectedText.length);
  }

  function prefixLines(prefix: string, placeholder: string) {
    const textarea = contentRef.current;
    if (!textarea) {
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formValues.content.slice(start, end) || placeholder;
    const transformed = selectedText
      .split("\n")
      .map((line) => `${prefix}${line || placeholder}`)
      .join("\n");
    const nextContent =
      formValues.content.slice(0, start) + transformed + formValues.content.slice(end);

    updateContent(nextContent, start, start + transformed.length);
  }

  function cancelEdit() {
    setFormValues(blankForm());
    setFormError(undefined);
    onEntryHandled?.();
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: JournalActionState = await saveJournalEntryAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      setFormError(undefined);
      setFormValues(blankForm());
      onEntryHandled?.();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-1">
      <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
              Private to your account
            </p>
            <h2 className="mt-2 text-xl font-semibold text-[var(--color-foreground)]">
              {formValues.entryId ? "Edit Entry" : "Write a New Entry"}
            </h2>
          </div>
          <button
            className="rounded-full bg-[var(--color-card-alt)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
            onClick={() => setIsExpanded((current) => !current)}
            type="button"
          >
            {isExpanded ? <Minimize2 size={16} /> : <Expand size={16} />}
          </button>
        </div>

        <form action={handleSubmit} className="mt-5 space-y-3">
          <input name="entryId" type="hidden" value={formValues.entryId} />

          <input
            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
            name="title"
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                title: event.target.value,
              }))
            }
            placeholder="Entry title (optional)"
            value={formValues.title}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="category"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  category: event.target.value as "LIFE" | "ACADEMIC",
                }))
              }
              value={formValues.category}
            >
              <option value="LIFE">Life</option>
              <option value="ACADEMIC">Academic</option>
            </select>

            <select
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="entryType"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  entryType: event.target.value as
                    | "FREE_THOUGHT"
                    | "ACADEMIC"
                    | "LIFE"
                    | "EMOTION",
                }))
              }
              value={formValues.entryType}
            >
              <option value="FREE_THOUGHT">Free thought</option>
              <option value="ACADEMIC">Academic</option>
              <option value="LIFE">Life</option>
              <option value="EMOTION">Emotion</option>
            </select>
          </div>

          <select
            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
            name="projectId"
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                projectId: event.target.value,
              }))
            }
            value={formValues.projectId}
          >
            <option value="">No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>

          {isExpanded ? (
            <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] p-3">
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => prefixLines("# ", "Title")} type="button"><Heading1 size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => prefixLines("## ", "Section")} type="button"><Heading2 size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => wrapSelection("**", "**", "important")} type="button"><Bold size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => wrapSelection("*", "*", "reflection")} type="button"><Italic size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => prefixLines("- ", "point")} type="button"><List size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => prefixLines("- [ ] ", "next step")} type="button"><ListChecks size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => prefixLines("> ", "quote")} type="button"><Quote size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => wrapSelection("`", "`", "code")} type="button"><Code2 size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]" onClick={() => wrapSelection("[", "](https://)", "link text")} type="button"><Link2 size={15} /></button>
                </div>

                <textarea
                  ref={contentRef}
                  className="min-h-[65vh] w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-4 font-mono text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                  name="content"
                  onChange={(event) =>
                    setFormValues((current) => ({
                      ...current,
                      content: event.target.value,
                    }))
                  }
                  placeholder="Write with markdown here. Use headings, emphasis, checklists, links, and notes just like a lightweight writing doc."
                  value={formValues.content}
                />
              </div>

              <aside className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Markdown Cheatsheet
                </p>
                <div className="mt-4 space-y-3">
                  {markdownShortcuts.map((shortcut) => (
                    <div
                      key={shortcut.label}
                      className="rounded-[1rem] bg-[var(--color-card)] px-3 py-3"
                    >
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {shortcut.label}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[var(--color-muted)]">
                        {shortcut.example}
                      </p>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          ) : (
            <textarea
              ref={contentRef}
              className="min-h-40 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="content"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  content: event.target.value,
                }))
              }
              placeholder="Write about research, life, emotion, or whatever feels important to keep."
              value={formValues.content}
            />
          )}

          {formError ? (
            <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center justify-center rounded-full bg-[var(--color-foreground)] px-4 py-3 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
              disabled={isSaving}
              type="submit"
            >
              {isSaving ? "Saving..." : formValues.entryId ? "Save changes" : "Save entry"}
            </button>
            {formValues.entryId ? (
              <button
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm font-semibold text-[var(--color-foreground)]"
                onClick={cancelEdit}
                type="button"
              >
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>
      </section>
    </div>
  );
}
