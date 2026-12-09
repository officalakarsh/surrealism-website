import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/cn";

type ContainerProps<T extends ElementType> = {
  as?: T;
  /** "default" for content, "wide" for galleries and heroes, "narrow" for prose. */
  width?: "narrow" | "default" | "wide";
} & Omit<ComponentProps<T>, "as">;

const widths = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-[90rem]",
} as const;

/** Centered page column with responsive horizontal padding. */
export function Container<T extends ElementType = "div">({
  as,
  width = "default",
  className,
  ...props
}: ContainerProps<T>) {
  const Component: ElementType = as ?? "div";
  return (
    <Component className={cn("mx-auto w-full px-5 sm:px-8", widths[width], className)} {...props} />
  );
}
