import { LEVERS, LEVER_LABELS, type Lever, type Report } from "@/lib/engine";
import { percent, usd } from "@/lib/format";

const NOTES: Record<Lever, string> = {
  model: "Same work on a model that passes your quality bar",
  routing: "Easy requests sent to a smaller model",
  caching: "Repeated prefix billed at the cached rate",
  batch: "Work that can wait, at batch prices",
};

interface Row {
  key: string;
  label: string;
  note: string;
  start: number;
  size: number;
  value: string;
  kind: "total" | "saving" | "none";
}

/** A waterfall from today's cost to the optimised cost. It is a real table, so it reads without the bars. */
export function LeverChart({ report }: { report: Report }) {
  const max = report.currentMonthly || 1;
  const rows: Row[] = [
    { key: "now", label: "Today", note: "Your current monthly cost", start: 0, size: max, value: usd(report.currentMonthly), kind: "total" },
  ];
  let level = report.currentMonthly;
  for (const lever of LEVERS) {
    const saved = report.levers[lever];
    const optional = lever === "routing" && saved === 0 && report.optionalRoutingMonthly > 0;
    level -= saved;
    rows.push({
      key: lever,
      label: LEVER_LABELS[lever],
      note: optional ? `Not counted. Could save ${usd(report.optionalRoutingMonthly)} more if easy requests don't need a frontier model` : NOTES[lever],
      start: level,
      size: saved,
      value: saved > 0 ? `−${usd(saved)}` : "$0",
      kind: saved > 0 ? "saving" : "none",
    });
  }
  rows.push({
    key: "after",
    label: "Optimised",
    note: `${percent(report.savingsPercent)} less than today`,
    start: 0,
    size: report.optimisedMonthly,
    value: usd(report.optimisedMonthly),
    kind: "total",
  });

  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Monthly cost after each lever, in the order they are applied</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Step</th>
          <th scope="col">Share of today&apos;s cost</th>
          <th scope="col">Per month</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-t border-rule py-3 first:border-t-0 sm:grid-cols-[15rem_1fr_6.5rem]">
            <th scope="row" className="font-normal">
              <span className={row.kind === "total" ? "block font-bold" : "block font-semibold"}>{row.label}</span>
              <span className="block text-sm text-muted">{row.note}</span>
            </th>
            <td className="order-3 col-span-2 h-5 sm:order-none sm:col-span-1">
              {row.size > 0 && (
                <span
                  aria-hidden="true"
                  className={`block h-5 rounded-r-[4px] ${row.kind === "total" ? "bg-ink" : "bg-save"}`}
                  style={{ marginLeft: `${(row.start / max) * 100}%`, width: `max(3px, ${(row.size / max) * 100}%)` }}
                />
              )}
            </td>
            <td className={`text-right ${row.kind === "none" ? "text-muted" : "font-bold"}`}>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
