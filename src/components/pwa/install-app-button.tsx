"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { promptInstall, useInstallState } from "./use-install";

/**
 * "Get the app": opens the install dialog where the browser supports it,
 * otherwise links to the instructions on /app. Hidden inside the installed app.
 */
export function InstallAppButton({ className, onDone }: { className?: string; onDone?: () => void }) {
  const state = useInstallState();
  const style = cn(
    "inline-flex items-center gap-2 rounded-pill border-hairline px-4 py-2 text-sm text-cream-50 transition-colors hover:border-gold-400",
    className,
  );
  const icon = (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-400" aria-hidden>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7v7m0 0-3-3m3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );

  if (state === "installed" || state === "unknown") return null;
  if (state === "prompt") {
    return (
      <button type="button" className={style} onClick={() => void promptInstall().then(() => onDone?.())}>
        {icon} Install the app
      </button>
    );
  }
  return (
    <Link href={state === "ios" ? "/app#iphone" : "/app"} className={style} onClick={onDone}>
      {icon} Get the app
    </Link>
  );
}
