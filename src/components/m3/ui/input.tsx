/**
 * Champ texte Material 3 (outlined, coins larges), même API que
 * `@/components/ui/input` (error, icon).
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  icon?: React.ReactNode;
}

export const m3FieldClasses = (error?: boolean) =>
  cn(
    "w-full rounded-2xl border bg-m3-surface-container-lowest px-4 type-body-l text-m3-on-surface",
    "placeholder:text-m3-on-surface-variant/70",
    "transition-[border-color,box-shadow] duration-200",
    "focus:outline-none focus-visible:outline-none",
    "disabled:cursor-not-allowed disabled:opacity-50",
    error
      ? "border-m3-error focus:shadow-[inset_0_0_0_1px_rgb(var(--m3-error))]"
      : "border-m3-outline-variant hover:border-m3-outline focus:border-m3-primary focus:shadow-[inset_0_0_0_1px_rgb(var(--m3-primary))]"
  );

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, icon, ...props }, ref) => {
    return (
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-m3-on-surface-variant">
            {icon}
          </div>
        )}
        <input
          type={type}
          aria-invalid={error || undefined}
          className={cn("flex h-14", m3FieldClasses(error), icon && "pl-12", className)}
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
