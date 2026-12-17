"use server";

import { revalidatePath } from "next/cache";
import { InvalidTransitionError } from "@/lib/order-status";
import { approveArtwork, CustomerActionError, requestRevision, submitReview } from "@/server/orders/customer";

export interface ActionState {
  status: "idle" | "success" | "error";
  message?: string;
  redirectTo?: string;
}

function failure(err: unknown): ActionState {
  if (err instanceof CustomerActionError) return { status: "error", message: err.message };
  if (err instanceof InvalidTransitionError) return { status: "error", message: "This preview can't be changed right now." };
  console.error("[order page] action failed", err);
  return { status: "error", message: "Something went wrong. Please try again or contact us." };
}

export async function approveAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  if (formData.get("confirm") !== "on") return { status: "error", message: "Please tick the box to confirm." };
  try {
    await approveArtwork(token);
    revalidatePath(`/orders/${token}`);
    return { status: "success", message: "Approved! We're preparing your print." };
  } catch (err) {
    return failure(err);
  }
}

export async function revisionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  try {
    const { checkoutUrl } = await requestRevision(token, String(formData.get("notes") ?? ""));
    if (checkoutUrl) return { status: "success", redirectTo: checkoutUrl };
    revalidatePath(`/orders/${token}`);
    return { status: "success", message: "Thanks! We'll send an updated preview soon." };
  } catch (err) {
    return failure(err);
  }
}

export async function reviewAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  try {
    await submitReview(token, {
      rating: Number(formData.get("rating")),
      body: String(formData.get("body") ?? ""),
      displayName: String(formData.get("displayName") ?? ""),
    });
    revalidatePath(`/orders/${token}`);
    return { status: "success", message: "Thank you! Your review will appear once approved." };
  } catch (err) {
    return failure(err);
  }
}
