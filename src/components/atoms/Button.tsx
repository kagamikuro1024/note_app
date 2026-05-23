import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "terracotta" | "sage" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  const baseStyle =
    "inline-flex items-center justify-center font-mono font-medium border border-vintage-border focus:outline-none transition-all active:translate-y-[1px] active:shadow-none hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)] select-none disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-sepia text-ink hover:bg-vintage-border/30 border-vintage-border shadow-sm",
    secondary:
      "bg-transparent text-vintage-muted hover:text-ink hover:bg-vintage-border/20 border-transparent",
    terracotta:
      "bg-[#C2593F] text-[#F4F1EA] hover:bg-[#B14E35] border-[#A8452D] shadow-[0_2px_4px_rgba(194,89,63,0.15)]",
    sage:
      "bg-[#607A66] text-[#F4F1EA] hover:bg-[#526B57] border-[#485E4C] shadow-[0_2px_4px_rgba(96,122,102,0.15)]",
    danger:
      "bg-[#C2593F]/10 text-terracotta border-terracotta/30 hover:bg-[#C2593F]/20",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-sm",
    md: "px-4 py-2 text-sm rounded",
    lg: "px-5 py-2.5 text-base rounded-md",
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
