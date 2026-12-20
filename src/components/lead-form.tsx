"use client";

import { useId, useState } from "react";
import { messageOf, post } from "@/lib/api-client";
import { SPEND_BANDS, type LeadKind } from "@/lib/leads";

const COPY: Record<LeadKind, { button: string; emailed: string; stored: string }> = {
  save: {
    button: "Email me this report",
    emailed: "Sent. Check your inbox for the link.",
    stored: "Saved, but we couldn't send the email. Copy this page's link to keep the report.",
  },
  call: {
    button: "Request a call",
    emailed: "Request received. Meterline will reply by email to arrange a time.",
    stored: "Request received. Meterline will reply by email to arrange a time.",
  },
  price_alert: {
    button: "Tell me when prices drop for my stack",
    emailed: "You're on the list. We'll only email if a price change could save you money.",
    stored: "You're on the list. We'll only email if a price change could save you money.",
  },
};

export function LeadForm({ reportId, kind }: { reportId: string; kind: LeadKind }) {
  const id = useId();
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "failed"; message?: string }>({ status: "idle" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setState({ status: "sending" });
    try {
      const { emailed } = await post<{ emailed: boolean }>("/api/leads", { ...fields, reportId, kind });
      setState({ status: "done", message: emailed ? COPY[kind].emailed : COPY[kind].stored });
    } catch (error) {
      setState({ status: "failed", message: messageOf(error) });
    }
  }

  if (state.status === "done")
    return (
      <p role="status" className="rounded bg-save-soft px-4 py-3 font-semibold">
        {state.message}
      </p>
    );

  return (
    <form onSubmit={submit} className="max-w-xl">
      <label htmlFor={`${id}-email`} className="mb-1 block font-semibold">
        Work email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" className="field sm:flex-1" />
        <button type="submit" className="btn btn-primary" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Sending…" : COPY[kind].button}
        </button>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer py-1">Add company details (optional)</summary>
        <div className="mt-2 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={`${id}-company`} className="mb-1 block font-semibold">
              Company
            </label>
            <input id={`${id}-company`} name="company" maxLength={120} autoComplete="organization" className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-role`} className="mb-1 block font-semibold">
              Role
            </label>
            <input id={`${id}-role`} name="role" maxLength={80} autoComplete="organization-title" className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-band`} className="mb-1 block font-semibold">
              Monthly LLM spend
            </label>
            <select id={`${id}-band`} name="spendBand" className="field" defaultValue="">
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((band) => (
                <option key={band}>{band}</option>
              ))}
            </select>
          </div>
        </div>
      </details>
      <div hidden>
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="mt-3 text-sm text-muted">Your email and company never appear on the public report.</p>
      <div role="alert">{state.status === "failed" && <p className="mt-2 font-semibold text-over">{state.message}</p>}</div>
    </form>
  );
}
