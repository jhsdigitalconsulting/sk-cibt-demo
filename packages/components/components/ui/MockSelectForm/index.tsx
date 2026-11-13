"use client";

import { FC, FormEvent, useState } from "react";

export interface MockSelectField {
  label: string;
  placeholder: string;
  options: string;
}

export interface MockAddOn {
  label: string;
}

export interface MockSelectFormProps {
  title?: string;
  fields?: MockSelectField[];
  addOns?: MockAddOn[];
  emailPlaceholder?: string;
  buttonLabel: string;
  buttonOutlined?: boolean;
  footnote?: string;
  resultText: string;
  layout?: "card" | "inline";
}

const MockSelectForm: FC<MockSelectFormProps> = ({
  title,
  fields: fieldsProp,
  addOns: addOnsProp,
  emailPlaceholder,
  buttonLabel,
  buttonOutlined = false,
  footnote,
  resultText,
  layout,
}) => {
  const [showResult, setShowResult] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setShowResult(true);
  };

  const fields = fieldsProp || [];
  const addOns = addOnsProp || [];
  const isCard = (layout || "card") === "card";
  const wrapper = isCard
    ? "bg-white text-cibt-navy rounded-xl shadow-lg p-6 w-full max-w-4xl"
    : "w-full";
  const gridCols = isCard
    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
    : "grid-cols-1 lg:grid-cols-3";
  const buttonClass = buttonOutlined
    ? "border-2 border-cibt-crimson text-cibt-crimson bg-transparent hover:bg-cibt-crimson hover:text-white"
    : "bg-cibt-crimson text-white border-2 border-cibt-crimson hover:opacity-90";

  return (
    <form onSubmit={onSubmit} className={wrapper}>
      {title && <h3 className="!mt-0 !mb-4 text-xl">{title}</h3>}
      {fields.length > 0 && (
        <div className={`grid gap-4 ${gridCols}`}>
          {fields.map((f, i) => (
            <label key={`${f.label}-${i}`} className="flex flex-col gap-1 text-sm font-medium min-w-0">
              <span>
                {f.label} <span className="text-cibt-crimson" aria-hidden="true">*</span>
              </span>
              <select
                required
                defaultValue=""
                className="border border-gray-300 rounded-md px-3 py-2 bg-white text-cibt-navy"
              >
                <option value="" disabled>
                  {f.placeholder}
                </option>
                {(f.options || "")
                  .split(",")
                  .map((o) => o.trim())
                  .filter(Boolean)
                  .map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
      )}
      {emailPlaceholder && (
        <input
          type="email"
          required
          aria-label={emailPlaceholder}
          placeholder={emailPlaceholder}
          className="w-full border border-gray-300 rounded-md px-3 py-3 mb-3 bg-white text-cibt-navy"
        />
      )}
      {addOns.length > 0 && (
        <fieldset className="mt-4 border-0 p-0">
          <legend className="text-xs font-semibold tracking-wider mb-2">ADD-ONS:</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {addOns.map((a, i) => (
              <label key={`${a.label}-${i}`} className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="accent-cibt-crimson" />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="mt-4 flex flex-col items-start gap-2">
        <button type="submit" className={`px-6 py-3 rounded-lg text-sm font-medium tracking-wider transition-colors ${buttonClass}`}>
          {buttonLabel || "Submit"}
        </button>
        {footnote && <p className="!my-0 text-sm text-gray-500">{footnote}</p>}
      </div>
      <div aria-live="polite" className="mt-3">
        {showResult && resultText && (
          <p className="!my-0 rounded-md bg-cibt-cream text-cibt-navy px-4 py-3 text-sm">{resultText}</p>
        )}
      </div>
    </form>
  );
};

export { MockSelectForm };
export default MockSelectForm;
