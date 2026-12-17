"use client";

import Link from "next/link";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { promptInstall, useInstallState } from "./use-install";

interface InstallAppButtonProps {
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Where the instructions are when the browser has no install dialog (iPhone, Firefox...). */
  instructionsHref?: string;
  /** Show a small note instead of nothing when already running as the installed app. */
  showInstalled?: boolean;
  onDone?: () => void;
}

/**
 * "Get the app": opens the install dialog where the browser supports it,
 * otherwise links to the install steps. Hidden inside the installed app.
 */
export function InstallAppButton({
  className,
  variant = "secondary",
  size = "md",
  instructionsHref,
  showInstalled,
  onDone,
}: InstallAppButtonProps) {
  const state = useInstallState();
  const style = buttonClasses(variant, size, className);
  const icon = (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", variant === "primary" ? "text-ink-950" : "text-gold-400")} aria-hidden>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7v7m0 0-3-3m3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );

  if (state === "unknown") return null;
  if (state === "installed") {
    return showInstalled ? (
      <p className="text-sm text-gold-300">✓ You&apos;re using the {variant === "primary" ? "app" : "installed app"}.</p>
    ) : null;
  }
  if (state === "prompt") {
    return (
      <button type="button" className={style} onClick={() => void promptInstall().then(() => onDone?.())}>
        {icon} Install the app
      </button>
    );
  }
  const href = instructionsHref ?? (state === "ios" ? "/app#iphone" : "/app#android");
  return (
    <Link href={href} className={style} onClick={onDone}>
      {icon} Get the app
    </Link>
  );
}
