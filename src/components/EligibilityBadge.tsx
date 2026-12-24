interface Props {
  eligible: boolean;
}

/** Green "Yes" / red "No" pill — the primary use of color in the UI. */
export function EligibilityBadge({ eligible }: Props) {
  return (
    <span className={`badge ${eligible ? "badge--yes" : "badge--no"}`}>
      <span className="dot" />
      {eligible ? "Yes" : "No"}
    </span>
  );
}
