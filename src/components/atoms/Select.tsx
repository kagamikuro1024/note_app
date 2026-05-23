import React from "react";

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[];
  error?: string;
}

export function Select({
  label,
  options,
  error,
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col w-full font-mono">
      {label && (
        <label className="mb-1 text-xs font-semibold text-vintage-muted uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className={`w-full px-3 py-2 text-sm bg-cream text-ink border border-vintage-border rounded appearance-none focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta/20 transition-colors shadow-inner cursor-pointer ${
            error ? "border-terracotta" : ""
          } ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} className="bg-cream text-ink">
              {option.label}
            </option>
          ))}
        </select>
        {/* Custom vintage down caret */}
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-vintage-muted/60">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
      {error && <span className="mt-1 text-xs text-terracotta">{error}</span>}
    </div>
  );
}
