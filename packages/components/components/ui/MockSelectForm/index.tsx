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
    ? "bg-surface-page text-text-primary rounded-xl shadow-lg p-6 lg:px-10 lg:py-8 w-full"
    : "w-full";
  // Card with no add-ons/email: on large screens the button sits in the same row as the fields.
  const buttonInRow = isCard && fields.length > 0 && addOns.length === 0 && !emailPlaceholder;
  const gridCols = buttonInRow
    ? "grid-cols-1 md:grid-cols-2 lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))_auto] lg:items-end"
    : isCard
      ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 lg:grid-cols-3";
  // The card sits on its own white surface, so it uses fixed action roles. The
  // inline layout has no surface of its own and follows the active theme.
  const buttonClass = isCard
    ? buttonOutlined
      ? "border-2 border-action-primary-bg text-text-brand bg-transparent hover:bg-action-primary-bg hover:text-action-primary-text"
      : "bg-action-primary-bg text-action-primary-text border-2 border-action-primary-bg hover:bg-action-primary-bg-hover"
    : buttonOutlined
      ? "border-2 border-theme-btn-outlined-border text-theme-btn-outlined-text bg-transparent hover:bg-theme-btn-outlined-hover-bg hover:text-theme-btn-outlined-hover-text"
      : "bg-theme-btn-bg text-theme-btn-text border-2 border-theme-btn-bg hover:bg-theme-btn-hover-bg hover:text-theme-btn-hover-text";
  const requiredMark = isCard ? "text-text-brand" : "text-theme-heading-alt";

  const submitButton = (
    <button type="submit" className={`px-6 py-3 rounded-lg text-sm font-semibold tracking-wider transition-colors ${buttonClass}`}>
      {buttonLabel || "Submit"}
    </button>
  );

  return (
    <form onSubmit={onSubmit} className={wrapper}>
      {title && <h3 className="!mt-0 !mb-4 text-xl lg:text-2xl font-bold">{title}</h3>}
      {fields.length > 0 && (
        <div
          className={`grid gap-4 ${gridCols}`}
          style={{ "--cols": fields.length } as React.CSSProperties}
        >
          {fields.map((f, i) => (
            <label key={`${f.label}-${i}`} className="flex flex-col gap-1 font-medium min-w-0">
              <span className="text-xs">
                {f.label} <span className={requiredMark} aria-hidden="true">*</span>
              </span>
              <select
                required
                defaultValue=""
                className="appearance-none border border-border-interactive rounded-md bg-surface-page bg-no-repeat bg-[position:right_1rem_center] bg-[length:0.75rem] py-3 pl-3 pr-10 text-sm text-text-primary bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2012%208%27%20fill=%27none%27%20stroke=%27%231f3544%27%20stroke-width=%271.8%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M1%201.5l5%205%205-5%27/%3E%3C/svg%3E')]"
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
          {buttonInRow && submitButton}
        </div>
      )}
      {emailPlaceholder && (
        <input
          type="email"
          required
          aria-label={emailPlaceholder}
          placeholder={emailPlaceholder}
          className="w-full border border-border-interactive rounded-md px-3 py-3 mb-3 bg-surface-page text-text-primary"
        />
      )}
      {addOns.length > 0 && (
        <fieldset className="mt-4 border-0 p-0">
          <legend className="text-xs font-semibold tracking-wider mb-2">ADD-ONS:</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {addOns.map((a, i) => (
              <label key={`${a.label}-${i}`} className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="accent-action-primary-bg" />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="mt-4 flex flex-col items-start gap-2">
        <div className={buttonInRow ? "lg:hidden" : ""}>{submitButton}</div>
        {footnote && <p className="!my-0 text-sm text-text-muted">{footnote}</p>}
      </div>
      <div aria-live="polite" className="mt-3">
        {showResult && resultText && (
          <p className="!my-0 rounded-md bg-surface-raised text-text-primary px-4 py-3 text-sm">{resultText}</p>
        )}
      </div>
    </form>
  );
};

export { MockSelectForm };
export default MockSelectForm;
