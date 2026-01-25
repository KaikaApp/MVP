"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  autoResize?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, autoResize = false, onChange, ...props }, ref) => {
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

    const handleResize = React.useCallback(() => {
      const textarea = textareaRef.current;
      if (textarea && autoResize) {
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }, [autoResize]);

    React.useEffect(() => {
      handleResize();
    }, [handleResize, props.value]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      handleResize();
      onChange?.(e);
    };

    return (
      <textarea
        className={cn(
          "flex min-h-[120px] w-full rounded-xl border bg-white/80 px-4 py-3 text-sm transition-all duration-200",
          "placeholder:text-kaika-slate-400",
          "focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 focus:border-transparent focus:bg-white",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "resize-none",
          error
            ? "border-red-300 focus:ring-red-300"
            : "border-kaika-slate-200 hover:border-kaika-lavender-200",
          autoResize && "overflow-hidden",
          className
        )}
        ref={(node) => {
          textareaRef.current = node;
          if (typeof ref === "function") {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        }}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };















