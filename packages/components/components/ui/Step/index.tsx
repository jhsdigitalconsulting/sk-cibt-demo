import { FC } from "react";

export interface StepProps {
  number: number;
  title: string;
  body: string;
  isLast?: boolean;
}

const Step: FC<StepProps> = ({ number, title, body, isLast = false }) => {
  return (
    <div className="relative flex gap-4 pb-8">
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-5 top-12 bottom-0 w-px bg-theme-text-muted opacity-40"
        />
      )}
      <div className="shrink-0 w-10 h-10 rounded-lg bg-surface-inverse text-text-inverse flex items-center justify-center font-semibold">
        {number}
      </div>
      <div className="min-w-0">
        <h4 className="!mt-0 !mb-1 text-lg font-semibold text-theme-heading">{title}</h4>
        <p className="!my-0 text-theme-text-muted">{body}</p>
      </div>
    </div>
  );
};

export { Step };
export default Step;
