import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  error?: boolean;
  variant?: 'default' | 'user1' | 'user2' | 'org';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, variant = 'default', ...props }, ref) => {
    const variantStyles = {
      default: "focus-visible:ring-ring",
      user1: "focus-visible:ring-primary border-primary/20 focus:border-primary/40",
      user2: "focus-visible:ring-secondary border-secondary/20 focus:border-secondary/40",
      org: "focus-visible:ring-org border-org/20 focus:border-org/40",
    };

    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-lg border bg-muted/50 px-4 py-2 text-sm font-medium transition-all duration-200",
          "placeholder:text-muted-foreground/60",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-50",
          variantStyles[variant],
          error && "border-destructive focus-visible:ring-destructive",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
