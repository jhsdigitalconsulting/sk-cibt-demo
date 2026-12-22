import { FC } from "react";

export interface ChecklistItem {
  text: string;
}

interface ChecklistProps {
  items: ChecklistItem[];
}

const Checklist: FC<ChecklistProps> = ({ items }) => {
  if (!items || items.length === 0) return null;
  return (
    <ul className="list-none p-0 m-0 flex flex-col gap-2">
      {items.map((item, i) => (
        <li key={`${item.text}-${i}`} className="flex items-start gap-2">
          <span aria-hidden="true" className="text-feedback-success-text font-bold leading-6">✓</span>
          <span>{item.text}</span>
        </li>
      ))}
    </ul>
  );
};

export default Checklist;
