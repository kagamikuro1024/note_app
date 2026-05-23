import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col w-full font-mono">
        {label && (
          <label className="mb-1 text-xs font-semibold text-vintage-muted uppercase tracking-wider">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-3 py-2 text-sm bg-cream text-ink border border-vintage-border rounded focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta/20 placeholder:text-vintage-muted/40 transition-colors shadow-inner ${
            error ? "border-terracotta focus:ring-terracotta/25" : ""
          } ${className}`}
          {...props}
        />
        {error && (
          <span className="mt-1 text-xs text-terracotta">{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
