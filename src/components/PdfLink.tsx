interface Props {
  label: string;
  isNew: boolean;
  onOpen: () => void;
}

/**
 * "View Incentive Structure (PDF)" — opens the in-app view-only modal.
 * Label + NEW flag come from module_settings.
 */
export function PdfLink({ label, isNew, onOpen }: Props) {
  return (
    <div className="pdf">
      <span style={{ fontSize: 14 }}>📄</span>
      <a
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.preventDefault();
          onOpen();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        title="Opens in a view-only window"
      >
        {label}
      </a>
      {isNew && <span className="new">NEW</span>}
    </div>
  );
}
