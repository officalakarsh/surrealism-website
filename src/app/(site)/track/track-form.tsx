"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { requestOrderLink, type TrackState } from "./actions";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(requestOrderLink, { status: "idle" });
  if (state.status === "sent") return <FormMessage tone="success">{state.message}</FormMessage>;
  return (
    <form action={action} className="flex flex-col gap-6">
      {state.status === "error" && <FormMessage tone="error">{state.message}</FormMessage>}
      <Field label="Email used for the order" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Order number" htmlFor="orderNumber" hint="It's in your confirmation email, e.g. SOM-7K3F9Q.">
        <Input id="orderNumber" name="orderNumber" required autoCapitalize="characters" />
      </Field>
      <div>
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Sending…" : "Email me my order link"}</Button>
      </div>
    </form>
  );
}
