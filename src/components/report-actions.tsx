"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ownedReports, saveDraft, useHydrated } from "@/lib/client-store";
import type { Workload } from "@/lib/workload";

interface Props {
  reportId: string;
  url: string;
  shareText: string;
  workload: Workload;
}

/** The person who made the report gets sharing tools. Everyone else is invited to make their own. */
export function ReportActions({ reportId, url, shareText, workload }: Props) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const isOwner = hydrated && ownedReports().includes(reportId);

  const openInForm = () => {
    saveDraft({ description: "", lines: workload.lines, allowedProviders: workload.allowedProviders, inferred: {} });
    router.push("/#workload");
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  }

  // Same height either way, so finding out who is looking doesn't move the page.
  if (!isOwner)
    return (
      <div className="flex min-h-11 flex-wrap items-center gap-3">
        <Link href="/" className="btn btn-primary">
          Check my own bill
        </Link>
        <button type="button" className="btn" onClick={openInForm}>
          Start from this workload
        </button>
      </div>
    );

  const text = encodeURIComponent(shareText);
  const link = encodeURIComponent(url);
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-3">
      <button type="button" className="btn btn-primary" onClick={copy}>
        {copied === "copied" ? "Link copied" : "Copy link"}
      </button>
      <a className="btn" href={`https://x.com/intent/post?text=${text}&url=${link}`} target="_blank" rel="noopener noreferrer">
        Post on X
      </a>
      <a className="btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${link}`} target="_blank" rel="noopener noreferrer">
        Share on LinkedIn
      </a>
      <button type="button" className="btn" onClick={openInForm}>
        Edit workload
      </button>
      <p role="status" className="sr-only">
        {copied === "copied" && "Link copied"}
      </p>
      {copied === "failed" && <p className="basis-full text-sm">Copy this link: {url}</p>}
    </div>
  );
}
