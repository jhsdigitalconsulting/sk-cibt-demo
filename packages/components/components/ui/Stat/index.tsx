import { FC } from "react";

export interface StatProps {
  value: string;
  label: string;
}

const Stat: FC<StatProps> = ({ value, label }) => {
  if (!value && !label) return null;
  return (
    <div className="text-center px-2 py-4">
      <div className="font-serif text-4xl lg:text-5xl font-bold text-theme-heading leading-none">
        {value}
      </div>
      <div className="mt-2 text-sm text-theme-text-muted">{label}</div>
    </div>
  );
};

export { Stat };
export default Stat;
