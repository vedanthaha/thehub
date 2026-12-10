import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "glass" | "secondary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "aero-pill-primary font-semibold transition-all duration-200 active:scale-[0.985]",
  glass:
    "aero-glass text-[#142D40] hover:bg-white/90 hover:border-[#B7DAF0] font-medium transition-all duration-200 active:scale-[0.985]",
  secondary:
    "bg-[#EAF6FC] text-[#142D40] border border-[#D2E8F4] hover:bg-[#DCF0FA] font-medium transition-colors duration-200",
  outline:
    "bg-transparent text-[#142D40] border border-[#C3DFEF] hover:bg-white/70 font-medium transition-colors duration-200",
  ghost:
    "bg-transparent text-[#607789] hover:text-[#142D40] hover:bg-white/60 font-medium transition-colors duration-200",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-full",
  md: "h-10.5 px-5 text-[15px] rounded-full",
  lg: "h-12 px-6 text-base rounded-full",
  icon: "h-9.5 w-9.5 rounded-full",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
