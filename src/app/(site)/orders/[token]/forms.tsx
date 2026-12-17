"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/field";
import { approveAction, reviewAction, revisionAction, type ActionState } from "./actions";

const idle: ActionState = { status: "idle" };

export function PreviewDecision({
  token,
  freeRevisionsLeft,
  revisionFee,
}: {
  token: string;
  freeRevisionsLeft: number;
  revisionFee: string;
}) {
  const [mode, setMode] = useState<"approve" | "revise" | null>(null);
  const [approveState, approve, approving] = useActionState(approveAction, idle);
  const [reviseState, revise, revising] = useActionState(revisionAction, idle);

  useEffect(() => {
    if (reviseState.redirectTo) window.location.assign(reviseState.redirectTo);
  }, [reviseState.redirectTo]);

  const done = approveState.status === "success" ? approveState : reviseState.status === "success" && !reviseState.redirectTo ? reviseState : null;
  if (done) return <FormMessage tone="success">{done.message}</FormMessage>;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => setMode("approve")} variant={mode === "approve" ? "primary" : "secondary"}>
          Approve &amp; print
        </Button>
        <Button size="lg" onClick={() => setMode("revise")} variant={mode === "revise" ? "primary" : "secondary"}>
          Request changes
        </Button>
      </div>

      {mode === "approve" && (
        <form action={approve} className="flex flex-col gap-4 rounded-card border-hairline bg-ink-900/50 p-5">
          <input type="hidden" name="token" value={token} />
          {approveState.status === "error" && <FormMessage tone="error">{approveState.message}</FormMessage>}
          <label className="flex items-start gap-3 text-sm text-cream-200">
            <input type="checkbox" name="confirm" className="mt-1 h-4 w-4 accent-gold-400" required />
            I love it. I understand that after approval the artwork goes to print and can&apos;t be changed.
          </label>
          <div>
            <Button type="submit" disabled={approving}>{approving ? "Approving…" : "Confirm approval"}</Button>
          </div>
        </form>
      )}

      {mode === "revise" && (
        <form action={revise} className="flex flex-col gap-4 rounded-card border-hairline bg-ink-900/50 p-5">
          <input type="hidden" name="token" value={token} />
          {reviseState.status === "error" && <FormMessage tone="error">{reviseState.message}</FormMessage>}
          <Field
            label="What should we change?"
            htmlFor="notes"
            hint={freeRevisionsLeft > 0 ? `${freeRevisionsLeft} free revision${freeRevisionsLeft === 1 ? "" : "s"} left.` : `You've used your free revisions. This revision costs ${revisionFee}.`}
          >
            <Textarea id="notes" name="notes" required minLength={5} maxLength={2000} placeholder="e.g. Her left ear is white, and could the moon be bigger?" />
          </Field>
          <div>
            <Button type="submit" disabled={revising}>
              {revising ? "Sending…" : freeRevisionsLeft > 0 ? "Send revision request" : `Pay ${revisionFee} and send`}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export function ReviewForm({ token, petName }: { token: string; petName: string }) {
  const [state, action, pending] = useActionState(reviewAction, idle);
  const [rating, setRating] = useState(5);
  if (state.status === "success") return <FormMessage tone="success">{state.message}</FormMessage>;
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="rating" value={rating} />
      {state.status === "error" && <FormMessage tone="error">{state.message}</FormMessage>}
      <fieldset>
        <legend className="mb-2 text-sm text-cream-200">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n} className={n <= rating ? "text-3xl text-gold-400" : "text-3xl text-ink-600"}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={`How do you feel about ${petName}'s portrait?`} htmlFor="body">
        <Textarea id="body" name="body" required minLength={10} maxLength={1500} />
      </Field>
      <Field label="Name to show" htmlFor="displayName" hint="e.g. Maya R.">
        <Input id="displayName" name="displayName" required maxLength={60} />
      </Field>
      <div>
        <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Submit review"}</Button>
      </div>
    </form>
  );
}
