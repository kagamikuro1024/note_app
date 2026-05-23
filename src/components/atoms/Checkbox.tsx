"use client";

import React from "react";
import { motion } from "framer-motion";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled = false,
}: CheckboxProps) {
  const toggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  // SVG Path animation configurations
  const checkmarkVariants = {
    checked: { pathLength: 1, opacity: 1 },
    unchecked: { pathLength: 0, opacity: 0 },
  };

  // Strike-through line animation configurations
  const strikethroughVariants = {
    checked: { scaleX: 1 },
    unchecked: { scaleX: 0 },
  };

  return (
    <div
      onClick={toggle}
      className={`flex items-center gap-3 cursor-pointer select-none font-mono py-1 ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {/* Checkbox box */}
      <div className="relative flex items-center justify-center w-5 h-5 border border-vintage-border bg-cream rounded-sm shrink-0 shadow-sm hover:border-vintage-accent transition-colors">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 text-sage"
        >
          <motion.path
            d="M20 6L9 17L4 12"
            variants={checkmarkVariants}
            initial="unchecked"
            animate={checked ? "checked" : "unchecked"}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 30,
            }}
          />
        </svg>
      </div>

      {/* Label with strikethrough animation */}
      {label && (
        <span className="relative text-sm text-ink font-mono font-medium">
          {label}
          
          {/* Strike-through overlay */}
          <motion.div
            variants={strikethroughVariants}
            initial="unchecked"
            animate={checked ? "checked" : "unchecked"}
            transition={{
              duration: 0.25,
              ease: "easeInOut",
            }}
            className="absolute left-0 right-0 top-1/2 h-[1.5px] bg-vintage-muted/60"
            style={{ originX: 0 }}
          />
        </span>
      )}
    </div>
  );
}
