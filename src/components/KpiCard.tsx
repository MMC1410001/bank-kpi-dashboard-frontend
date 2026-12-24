interface Props {
  label: string;
  value: string;
  unit?: string;
}

/** A single supporting-KPI card (Count, Value, WIRR, Incentive/Lakh). */
export function KpiCard({ label, value, unit }: Props) {
  return (
    <div className="card kpi">
      <div className="kpi__label">{label}</div>
      <div className="kpi__value tnum">
        {value}
        {unit && <span className="kpi__unit">{unit}</span>}
      </div>
    </div>
  );
}
