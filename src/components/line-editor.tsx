"use client";

import { MODELS, PROVIDERS, PROVIDER_INFO, QUALITY_LABELS, QUALITY_LEVELS, TASKS, TASK_LABELS, getModel } from "@/lib/catalog";
import type { DraftLine } from "@/lib/client-store";
import type { IntakeField } from "@/lib/intake/schema";
import type { WorkloadLine } from "@/lib/workload";
import type { ReactNode } from "react";

export type FieldErrors = Partial<Record<keyof WorkloadLine, string>>;

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  inferred?: boolean;
  children: (aria: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}

function Field({ id, label, hint, error, inferred, children }: FieldProps) {
  const describedBy = [inferred && `${id}-inferred`, hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {inferred && (
          <span id={`${id}-inferred`} className="rounded bg-check-soft px-1.5 text-sm font-semibold text-check">
            Estimated, please check
          </span>
        )}
      </div>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy || undefined })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-over">
          {error}
        </p>
      )}
    </div>
  );
}

interface Props {
  line: DraftLine;
  index: number;
  errors: FieldErrors;
  inferred: IntakeField[];
  canRemove: boolean;
  onChange: (patch: Partial<DraftLine>) => void;
  onRemove: () => void;
}

export function LineEditor({ line, index, errors, inferred, canRemove, onChange, onRemove }: Props) {
  const id = (field: string) => `${line.id}-${field}`;
  const model = getModel(line.modelId);

  const numberField = (
    field: "requestsPerMonth" | "inputTokens" | "outputTokens" | "repeatedPrefixPercent" | "canWaitPercent",
    label: string,
    hint?: string,
  ) => (
    <Field id={id(field)} label={label} hint={hint} error={errors[field]} inferred={inferred.includes(field)}>
      {(aria) => (
        <input
          {...aria}
          type="number"
          inputMode="numeric"
          min={0}
          className="field"
          value={line[field] ?? ""}
          onChange={(e) => onChange({ [field]: e.target.value === "" ? null : Number(e.target.value) })}
        />
      )}
    </Field>
  );

  return (
    <fieldset className="sheet p-4 sm:p-6">
      <legend className="sr-only">
        Workload {index + 1}: {line.name || "unnamed"}
      </legend>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 max-w-sm flex-1">
          <Field id={id("name")} label="Workload name" error={errors.name}>
            {(aria) => <input {...aria} className="field" value={line.name} maxLength={60} onChange={(e) => onChange({ name: e.target.value })} />}
          </Field>
        </div>
        {canRemove && (
          <button type="button" className="btn" onClick={onRemove} aria-label={`Remove ${line.name || `workload ${index + 1}`}`}>
            Remove
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field id={id("modelId")} label="Current model" error={errors.modelId} inferred={inferred.includes("modelId")}>
          {(aria) => (
            <select
              {...aria}
              className="field"
              value={line.modelId}
              onChange={(e) => onChange({ modelId: e.target.value, usesCaching: getModel(e.target.value).cache.mode === "automatic" })}
            >
              {PROVIDERS.map((provider) => (
                <optgroup key={provider} label={PROVIDER_INFO[provider].label}>
                  {MODELS.filter((m) => m.provider === provider).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
        <Field id={id("task")} label="Task" inferred={inferred.includes("task")}>
          {(aria) => (
            <select {...aria} className="field" value={line.task} onChange={(e) => onChange({ task: e.target.value as DraftLine["task"] })}>
              {TASKS.map((task) => (
                <option key={task} value={task}>
                  {TASK_LABELS[task]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field id={id("quality")} label="Quality needed" inferred={inferred.includes("quality")}>
          {(aria) => (
            <select {...aria} className="field" value={line.quality} onChange={(e) => onChange({ quality: e.target.value as DraftLine["quality"] })}>
              {QUALITY_LEVELS.map((quality) => (
                <option key={quality} value={quality}>
                  {QUALITY_LABELS[quality]}
                </option>
              ))}
            </select>
          )}
        </Field>
        {numberField("requestsPerMonth", "Requests per month", "Count API calls. One chat is usually several.")}
        {numberField("inputTokens", "Input tokens per request", "Everything you send, including history. 750 words is about 1,000.")}
        {numberField("outputTokens", "Output tokens per request", "Include reasoning tokens if you're billed for them.")}
        {numberField("repeatedPrefixPercent", "% of input that repeats", "System prompt, tools and shared context at the start of every request.")}
        {numberField("canWaitPercent", "% of requests that can wait 24 hours", "Nightly jobs and backfills, not live users.")}
        <div className="space-y-2 self-center">
          {model.cache.mode === "automatic" ? (
            <p className="text-sm text-muted">{PROVIDER_INFO[model.provider].label} caches repeated input automatically, so it&apos;s already in your bill.</p>
          ) : (
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-5 accent-save" checked={line.usesCaching} onChange={(e) => onChange({ usesCaching: e.target.checked })} />
              We already use prompt caching
            </label>
          )}
          {model.batchDiscount !== null && (line.canWaitPercent ?? 0) > 0 && (
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-5 accent-save" checked={line.usesBatch} onChange={(e) => onChange({ usesBatch: e.target.checked })} />
              We already use the batch API
            </label>
          )}
        </div>
      </div>
    </fieldset>
  );
}
