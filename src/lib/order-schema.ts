/** Validation for the order wizard, shared by the client form and the server action. */
import { z } from "zod";
import { businessRules, shippingCountries } from "@/config/site";

export const PET_TYPES = ["DOG", "CAT", "RABBIT", "BIRD", "HORSE", "REPTILE", "OTHER"] as const;

const text = (max: number, message = "Required") => z.string().trim().min(1, message).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const petStep = z.object({
  petType: z.enum(PET_TYPES, { error: "Choose your pet type" }),
  petName: text(60, "What's your pet's name?"),
});

export const photosStep = z.object({
  photos: z
    .array(z.string().min(10))
    .min(businessRules.uploads.minPhotos, "Upload at least one photo")
    .max(businessRules.uploads.maxPhotos, `Up to ${businessRules.uploads.maxPhotos} photos`),
});

export const styleStep = z.object({
  styleId: text(40, "Choose a style"),
  notes: optionalText(2000),
});

export const productStep = z.object({
  productId: text(40, "Choose a size"),
});

export const detailsStep = z.object({
  email: z.email("Enter a valid email").max(200),
  customerName: text(100, "Enter your name"),
  phone: optionalText(40),
  shipName: text(100, "Enter the recipient's name"),
  shipLine1: text(200, "Enter the street address"),
  shipLine2: optionalText(200),
  shipCity: text(100, "Enter the city"),
  shipState: optionalText(100),
  shipPostalCode: text(20, "Enter the postal code"),
  shipCountryCode: z.string().refine((c) => c in shippingCountries, "Choose a country we ship to"),
  couponCode: optionalText(40),
  galleryConsent: z.boolean().default(false),
  acceptTerms: z.literal(true, { error: "Please confirm you understand custom items are non-returnable" }),
});

export const orderInput = petStep.and(photosStep).and(styleStep).and(productStep).and(detailsStep);
export type OrderInput = z.input<typeof orderInput>;
