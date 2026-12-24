/*
 * Pure DISPLAY formatting only. Per CLAUDE.md this project never computes or
 * derives a KPI value — these helpers reshape already-final numbers into the
 * exact strings the wireframe shows (currency, decimals, dates). No arithmetic
 * on KPI values beyond unit presentation of a value the backend already sent.
 */

/** Raw rupees (e.g. 2500.00) -> "2,500.00" as in the wireframe. Display-only
 * grouping/rounding of a value the backend already sent — not a KPI calc. */
export function accruedRupees(rawRupees: number): string {
  return rawRupees.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** 2dp fixed, e.g. 17 -> "17.00", 10.34 -> "10.34". */
export function fixed2(n: number): string {
  return n.toFixed(2);
}

/** "21 Feb – 20 Mar 2026" style cycle label. */
export function cycleLabel(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const d = (dt: Date) =>
    dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  const year = e.toLocaleDateString("en-GB", { year: "numeric" });
  return `${d(s)} – ${d(e)} ${year}`;
}

/** "17 Mar 2026" style updated-as-of label. */
export function updatedLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Initials for the avatar chip: FIRST + LAST name only, so a middle name is
 * ignored (e.g. "Jordan Lee Grey" -> "DG", "Morgan Reed" -> "MR",
 * "Cher" -> "C").
 */
export function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0]![0]!;
  const last = parts.length > 1 ? parts[parts.length - 1]![0]! : "";
  return (first + last).toUpperCase();
}
