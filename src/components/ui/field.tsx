import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-card border border-ink-600 bg-ink-900/70 px-4 py-3 text-cream-50 placeholder:text-cream-400/60 " +
  "transition-colors focus:border-gold-400 focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-danger";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-32 resize-y", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(control, "appearance-none bg-[length:12px] pr-10", className)}
      {...props}
    />
  );
}

/** Label + control + hint/error, wired up for screen readers. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-sm text-cream-200">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-cream-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Banner for form-level success and error messages. */
export function FormMessage({
  tone,
  children,
}: {
  tone: "success" | "error";
  children: ReactNode;
}) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-card border p-4 text-sm",
        tone === "error"
          ? "border-danger/40 bg-danger/10 text-cream-50"
          : "border-success/40 bg-success/10 text-cream-50",
      )}
    >
      {children}
    </p>
  );
}
