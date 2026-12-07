"use client";

/**
 * Bouton Material 3 Expressive, même API que `@/components/ui/button`
 * (variant, size, asChild, loading) : une page migrée change seulement
 * son import. Pilule au repos, coins resserrés à l'appui (shape morph).
 */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "m3-btn state-layer inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans type-label-l disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Action principale
        default: "bg-m3-primary text-m3-on-primary elev-1",
        premium: "bg-m3-primary text-m3-on-primary elev-1",
        destructive: "bg-m3-error text-m3-on-error",
        outline: "border border-m3-outline-variant bg-transparent text-m3-on-surface-variant",
        secondary: "bg-m3-secondary-container text-m3-on-secondary-container",
        ghost: "bg-transparent text-m3-on-surface-variant hover:text-m3-on-surface",
        link: "rounded-md text-m3-primary underline-offset-4 hover:underline",
        peach: "bg-m3-tertiary-container text-m3-on-tertiary-container",
        mint: "bg-m3-secondary-container text-m3-on-secondary-container",
      },
      size: {
        default: "h-10 px-6",
        sm: "h-9 px-4 type-label-m",
        lg: "h-12 px-7 text-[0.9375rem]",
        xl: "h-14 px-8 type-title-m",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <>
            <Spinner />
            <span>Chargement...</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

interface AnimatedButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
  children: React.ReactNode;
}

const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <>
            <Spinner />
            <span>Chargement...</span>
          </>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);
AnimatedButton.displayName = "AnimatedButton";

export { Button, AnimatedButton, buttonVariants };
