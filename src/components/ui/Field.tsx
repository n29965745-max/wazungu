import React from 'react';

// Shared base classes for all form fields. Centralised so the focus ring,
// border colour, and padding stay consistent across every form in the app.
const BASE_INPUT_CLASSES =
  'mt-1 block w-full border rounded-lg shadow-sm py-2.5 px-4 sm:text-sm text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0';

const FIELD_BORDER = 'border-gray-300 focus:border-[var(--color-purple-500)] focus:ring-[var(--color-purple-500)]';
const FIELD_BORDER_ERROR = 'border-red-400 focus:border-red-500 focus:ring-red-400';

function fieldClasses(hasError: boolean, extra?: string): string {
  return `${BASE_INPUT_CLASSES} ${hasError ? FIELD_BORDER_ERROR : FIELD_BORDER} ${extra ?? ''}`.trim();
}

interface FieldShellProps {
  id: string;
  label: string;
  error?: string | null;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

// Wrap every field with a label and an optional error message. Keeps the
// inline error rendering identical across input/textarea/select.
function FieldShell({ id, label, error, required, children, hint }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required ? <span className="text-red-500 ml-0.5" aria-hidden>*</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'name'> {
  id: string;
  name: string;
  label: string;
  error?: string | null;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, name, label, error, hint, required, className, ...props },
  ref,
) {
  const hasError = Boolean(error);
  return (
    <FieldShell id={id} label={label} error={error} required={required} hint={hint}>
      <input
        ref={ref}
        id={id}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={fieldClasses(hasError, className)}
        required={required}
        {...props}
      />
    </FieldShell>
  );
});

export interface TextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'name'> {
  id: string;
  name: string;
  label: string;
  error?: string | null;
  hint?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { id, name, label, error, hint, required, className, ...props },
  ref,
) {
  const hasError = Boolean(error);
  return (
    <FieldShell id={id} label={label} error={error} required={required} hint={hint}>
      <textarea
        ref={ref}
        id={id}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={`${fieldClasses(hasError, className)} placeholder-gray-400`.trim()}
        required={required}
        {...props}
      />
    </FieldShell>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'name'> {
  id: string;
  name: string;
  label: string;
  error?: string | null;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, name, label, error, hint, required, options, placeholder, className, ...props },
  ref,
) {
  const hasError = Boolean(error);
  return (
    <FieldShell id={id} label={label} error={error} required={required} hint={hint}>
      <select
        ref={ref}
        id={id}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={fieldClasses(hasError, `bg-white ${className ?? ''}`)}
        required={required}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});
