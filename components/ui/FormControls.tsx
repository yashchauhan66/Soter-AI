"use client";

import { useId } from "react";

interface BaseFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  id?: string;
}

export function FieldInput({
  label,
  hint,
  error,
  required,
  id,
  className = "",
  ...props
}: BaseFieldProps & React.InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-[var(--text)]">
        {label}
        {required ? <span className="ml-0.5 text-[var(--danger)]" aria-hidden="true">*</span> : null}
      </label>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-[10px] border bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55 ${
          error ? "border-[var(--danger)]" : "border-[rgb(var(--hairline-strong))]"
        } ${className}`}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FieldTextarea({
  label,
  hint,
  error,
  required,
  id,
  className = "",
  ...props
}: BaseFieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-[var(--text)]">
        {label}
        {required ? <span className="ml-0.5 text-[var(--danger)]" aria-hidden="true">*</span> : null}
      </label>
      <textarea
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-[104px] w-full rounded-[10px] border bg-[var(--surface)] p-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55 ${
          error ? "border-[var(--danger)]" : "border-[rgb(var(--hairline-strong))]"
        } ${className}`}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FieldSelect({
  label,
  hint,
  error,
  options,
  id,
  className = "",
  ...props
}: BaseFieldProps &
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    options: Array<{ value: string; label: string }>;
  }) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-[10px] border bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55 ${
          error ? "border-[var(--danger)]" : "border-[rgb(var(--hairline-strong))]"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error ? (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FieldCheckbox({
  label,
  hint,
  id,
  ...props
}: {
  label: string;
  hint?: string;
  id?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <label htmlFor={fieldId} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
      <input
        id={fieldId}
        type="checkbox"
        className="mt-0.5 h-5 w-5 shrink-0 rounded-[4px] border border-[rgb(var(--hairline-strong))] accent-[var(--accent)]"
        {...props}
      />
      <span className="flex flex-col">
        <span className="text-sm font-medium text-[var(--text)]">{label}</span>
        {hint ? <span className="text-xs text-[var(--text-muted)]">{hint}</span> : null}
      </span>
    </label>
  );
}

export function FieldRadioGroup({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (next: string) => void;
  options: Array<{ value: string; label: string; hint?: string }>;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1 text-sm font-medium text-[var(--text)]">{legend}</legend>
      {options.map((opt) => (
        <label key={opt.value} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
          />
          <span className="flex flex-col">
            <span className="text-sm font-medium text-[var(--text)]">{opt.label}</span>
            {opt.hint ? <span className="text-xs text-[var(--text-muted)]">{opt.hint}</span> : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function FieldSwitch({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-1">
      <label htmlFor={id} className="flex cursor-pointer flex-col">
        <span className="text-sm font-medium text-[var(--text)]">{label}</span>
        {hint ? <span className="text-xs text-[var(--text-muted)]">{hint}</span> : null}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked
            ? "border-[var(--accent)] bg-[var(--accent)]"
            : "border-[rgb(var(--hairline-strong))] bg-[var(--surface-2)]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-[var(--surface)] transition-transform duration-150 ${
            checked ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
