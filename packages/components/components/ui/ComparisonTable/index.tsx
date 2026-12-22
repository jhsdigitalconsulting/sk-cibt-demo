import { FC } from "react";

export interface ComparisonRow {
  label: string;
  otherValue: string;
  ourValue: string;
}

export interface ComparisonTableProps {
  otherHeading: string;
  ourHeading: string;
  rows?: ComparisonRow[];
}

const Mark: FC<{ value: string; ours: boolean }> = ({ value, ours }) => {
  const v = (value || "").trim().toLowerCase();
  if (v === "yes") {
    return (
      <span
        aria-label="Yes"
        role="img"
        className={`inline-flex w-6 h-6 rounded-full items-center justify-center text-text-inverse text-sm ${ours ? "bg-status-success" : "bg-neutral-600"}`}
      >
        ✓
      </span>
    );
  }
  if (v === "no") {
    return (
      <span aria-label="No" role="img" className="text-text-brand text-lg font-bold">
        ✕
      </span>
    );
  }
  return <span className="text-feedback-warning-text font-medium">{value}</span>;
};

const ComparisonTable: FC<ComparisonTableProps> = ({ otherHeading, ourHeading, rows = [] }) => {
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full border-collapse text-left bg-surface-page text-text-primary rounded-xl overflow-hidden">
        <thead>
          <tr>
            <th scope="col" className="p-4 w-1/2">
              <span className="sr-only">Feature</span>
            </th>
            <th scope="col" className="p-4 text-xs tracking-wider text-center text-text-muted">
              {otherHeading}
            </th>
            <th scope="col" className="p-4 text-xs tracking-wider text-center border-t-4 border-status-success bg-surface-raised font-bold">
              {ourHeading}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.label}-${i}`} className="border-t border-border-subtle">
              <th scope="row" className="p-4 font-medium">
                {r.label}
              </th>
              <td className="p-4 text-center">
                <Mark value={r.otherValue} ours={false} />
              </td>
              <td className="p-4 text-center bg-surface-raised">
                <Mark value={r.ourValue} ours />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { ComparisonTable };
export default ComparisonTable;
