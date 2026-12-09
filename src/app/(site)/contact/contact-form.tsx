"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { sendContactMessage, type ContactState } from "./actions";

const TOPICS = [
  "Question before ordering",
  "My order",
  "Damaged item",
  "Press or partnership",
  "Other",
];

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {
    status: "idle",
  });

  if (state.status === "success") return <FormMessage tone="success">{state.message}</FormMessage>;

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {state.status === "error" && state.message && (
        <FormMessage tone="error">{state.message}</FormMessage>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            aria-invalid={!!state.errors?.name}
          />
        </Field>
        <Field label="Email" htmlFor="email" error={state.errors?.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={!!state.errors?.email}
          />
        </Field>
      </div>
      <Field label="Topic" htmlFor="topic" error={state.errors?.topic}>
        <Select id="topic" name="topic" defaultValue={TOPICS[0]}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field
        label="Message"
        htmlFor="message"
        hint="If it's about an order, include your order number."
        error={state.errors?.message}
      >
        <Textarea id="message" name="message" required aria-invalid={!!state.errors?.message} />
      </Field>
      {/* Honeypot, hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
