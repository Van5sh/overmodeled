const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** Whole dollars from $100 up, cents below, so small bills don't round to nothing. */
export const usd = (n: number): string => (Math.abs(n) >= 100 || n === 0 ? whole.format(n) : cents.format(n));

/** Per-1M-token prices keep the digits the provider publishes, e.g. $0.105. */
export const rate = (n: number): string => `$${n < 1 ? Number(n.toFixed(4)).toString().padEnd(4, "0") : n.toFixed(2)}`;

export const count = (n: number): string => n.toLocaleString("en-US");
export const compactCount = (n: number): string => compact.format(n);
export const percent = (ratio: number): string => `${Math.round(ratio * 100)}%`;
export const longDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
