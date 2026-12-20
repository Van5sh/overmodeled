"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { messageOf, post } from "@/lib/api-client";
import { PROVIDERS, PROVIDER_INFO, type ProviderId } from "@/lib/catalog";
import { emptyDraft, loadDraft, rememberReport, saveDraft, useHydrated, type Draft, type DraftLine } from "@/lib/client-store";
import type { Report } from "@/lib/engine";
import { MAX_DESCRIPTION_CHARS, type IntakeField, type IntakeLine } from "@/lib/intake/schema";
import { MAX_LINES, newLine, workloadSchema, type WorkloadLine } from "@/lib/workload";
import { LineEditor, type FieldErrors } from "./line-editor";

// Only needed if a report can't be saved, so it stays out of the first load.
const ReportView = dynamic(() => import("./report-view").then((m) => m.ReportView));

const EXAMPLES = [
  {
    label: "Support bot and ticket tagging",
    text: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
  },
  {
    label: "Coding agent on Claude",
    text: "Coding agent on Claude Opus 5.5, 300k agent steps a month, around 15,000 tokens in and 900 out per step. Quality can't drop.",
  },
  {
    label: "Document Q&A",
    text: "RAG over our help docs with Gemini 4 Carbon. 120,000 questions a month, we stuff about 8,000 tokens of context in and get short answers back.",
  },
] as const;

/** Shows the default form while hydrating, then swaps in whatever was saved in this browser. */
export function WorkloadBuilder() {
  const hydrated = useHydrated();
  return <Builder key={hydrated ? "saved" : "default"} initial={hydrated ? loadDraft() : emptyDraft()} persist={hydrated} />;
}

function Builder({ initial, persist }: { initial: Draft; persist: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Record<string, FieldErrors>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [intake, setIntake] = useState<{ status: "idle" | "reading" | "done" | "failed"; message?: string }>({ status: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const [unsavedReport, setUnsavedReport] = useState<Report | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (persist) saveDraft(draft);
  }, [draft, persist]);

  const updateLine = (id: string, patch: Partial<DraftLine>) => {
    setDraft((d) => ({
      ...d,
      lines: d.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)),
      // Editing a field confirms it, so it stops being marked as an estimate.
      inferred: { ...d.inferred, [id]: (d.inferred[id] ?? []).filter((field) => !(field in patch)) },
    }));
    setErrors((e) => ({ ...e, [id]: {} }));
  };

  const addLine = () =>
    setDraft((d) => ({ ...d, lines: [...d.lines, newLine(`line-${Date.now()}`, { name: `Workload ${d.lines.length + 1}`, modelId: d.lines.at(-1)?.modelId })] }));

  const removeLine = (id: string) => setDraft((d) => ({ ...d, lines: d.lines.filter((line) => line.id !== id) }));

  const toggleProvider = (provider: ProviderId, on: boolean) =>
    setDraft((d) => ({ ...d, allowedProviders: PROVIDERS.filter((p) => (p === provider ? on : d.allowedProviders.includes(p))) }));

  async function readDescription() {
    setIntake({ status: "reading" });
    try {
      const { lines } = await post<{ lines: IntakeLine[] }>("/api/intake", { description: draft.description });
      const inferred: Record<string, IntakeField[]> = Object.fromEntries(lines.map((l) => [l.line.id, l.inferred]));
      setDraft((d) => ({ ...d, lines: lines.map((l) => l.line), inferred }));
      setErrors({});
      setIntake({
        status: "done",
        message: `We found ${lines.length === 1 ? "one workload" : `${lines.length} workloads`}. Nothing is calculated yet: check the fields below, especially the estimated ones.`,
      });
      formRef.current?.scrollIntoView({ block: "start" });
    } catch (error) {
      setIntake({ status: "failed", message: messageOf(error) });
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setUnsavedReport(null);
    const parsed = workloadSchema.safeParse({ lines: draft.lines, allowedProviders: draft.allowedProviders });
    if (!parsed.success) {
      const byLine: Record<string, FieldErrors> = {};
      for (const { path, message } of parsed.error.issues) {
        const line = path[0] === "lines" && typeof path[1] === "number" ? draft.lines[path[1]] : undefined;
        if (line) (byLine[line.id] ??= {})[path[2] as keyof WorkloadLine] ??= message;
      }
      setErrors(byLine);
      setFormError(draft.allowedProviders.length === 0 ? "Choose at least one provider you can use." : "Some fields need fixing. They're marked above.");
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setSubmitting(true);
    try {
      const { id } = await post<{ id: string }>("/api/reports", parsed.data);
      rememberReport(id);
      router.push(`/r/${id}`);
    } catch (error) {
      // The maths runs anywhere, so a storage problem never costs the user their answer.
      const { analyse } = await import("@/lib/engine");
      setUnsavedReport(analyse(parsed.data, new Date().toISOString().slice(0, 10)));
      setFormError(`${messageOf(error)} Your results are below, but they don't have a link to share.`);
      setSubmitting(false);
    }
  }

  const reading = intake.status === "reading";
  return (
    <div>
      <section aria-labelledby="describe" className="sheet border-ink p-4 sm:p-6">
        <label id="describe" htmlFor="description" className="text-lg font-bold">
          Describe how you use LLMs
        </label>
        <p id="description-hint" className="mt-1 text-muted">
          Say which model, what for, and roughly how often. Don&apos;t paste customer data.
        </p>
        <textarea
          id="description"
          aria-describedby="description-hint"
          className="field mt-3 min-h-28"
          maxLength={MAX_DESCRIPTION_CHARS}
          value={draft.description}
          onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
        />
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button type="button" className="btn btn-primary" disabled={reading || draft.description.trim().length < 10} onClick={readDescription}>
            {reading ? "Reading…" : "Fill in the form for me"}
          </button>
          <a href="#workload" className="link py-2">
            Skip to the form
          </a>
        </div>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[0.95rem]">
          <span className="text-muted">Examples:</span>
          {EXAMPLES.map((example) => (
            <button key={example.label} type="button" className="link min-h-8 cursor-pointer text-left" onClick={() => setDraft((d) => ({ ...d, description: example.text }))}>
              {example.label}
            </button>
          ))}
        </div>
      </section>
      <div role="status" className="mt-4">
        {intake.message && (
          <p className={`rounded px-4 py-3 font-semibold ${intake.status === "failed" ? "bg-check-soft" : "bg-save-soft"}`}>{intake.message}</p>
        )}
      </div>

      <form ref={formRef} id="workload" onSubmit={submit} noValidate className="mt-10 scroll-mt-6">
        <h2 className="text-2xl font-bold">Your workload</h2>
        <p className="mt-1 max-w-prose text-muted">Add one entry per job. Saved in this browser as you type.</p>
        <div className="mt-4 space-y-5">
          {draft.lines.map((line, index) => (
            <LineEditor
              key={line.id}
              line={line}
              index={index}
              errors={errors[line.id] ?? {}}
              inferred={draft.inferred[line.id] ?? []}
              canRemove={draft.lines.length > 1}
              onChange={(patch) => updateLine(line.id, patch)}
              onRemove={() => removeLine(line.id)}
            />
          ))}
        </div>
        {draft.lines.length < MAX_LINES && (
          <button type="button" className="btn mt-4" onClick={addLine}>
            Add another workload
          </button>
        )}

        <fieldset className="mt-8">
          <legend className="text-lg font-bold">Which providers could you use?</legend>
          <p className="mt-1 text-muted">Untick any that procurement or data rules put off limits.</p>
          <div className="mt-2 flex flex-wrap gap-x-6">
            {PROVIDERS.map((provider) => (
              <label key={provider} className="flex min-h-11 items-center gap-2.5">
                <input
                  type="checkbox"
                  className="size-5 accent-save"
                  checked={draft.allowedProviders.includes(provider)}
                  onChange={(e) => toggleProvider(provider, e.target.checked)}
                />
                {PROVIDER_INFO[provider].label}
              </label>
            ))}
          </div>
        </fieldset>

        <div role="alert" className="mt-6">
          {formError && <p className="rounded bg-over-soft px-4 py-3 font-semibold">{formError}</p>}
        </div>
        <button type="submit" className="btn btn-primary mt-4 w-full text-lg sm:w-auto sm:px-8" disabled={submitting}>
          {submitting ? "Calculating…" : "Show my savings"}
        </button>
        <p className="mt-3 text-sm text-muted">No login or email. Your report gets a public link without your name on it.</p>
      </form>

      {unsavedReport && <ReportView report={unsavedReport} />}
    </div>
  );
}
