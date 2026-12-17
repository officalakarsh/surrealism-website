"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArtImage } from "@/components/art/art-image";
import { DreamArt } from "@/components/art/dream-art";
import { WallMockup } from "@/components/home/wall-mockup";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import {
  businessRules,
  frameColorLabels,
  petTypeLabels,
  productTypeLabels,
  shippingCountries,
} from "@/config/site";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import { detailsStep, PET_TYPES, petStep, photosStep, productStep, styleStep } from "@/lib/order-schema";
import { locatedCountry } from "@/components/currency/use-currency";
import { PaymentBadges } from "@/components/payments/payment-badges";
import { currencyForCountry, type Currency } from "@/lib/currency";
import type { ProductOption, StyleSummary } from "@/server/catalog";
import { easing } from "@/styles/tokens";
import { getQuoteAction, placeOrderAction, type QuoteResult } from "./actions";
import { PhotoUploader, type UploadedPhoto } from "./photo-uploader";

const STEPS = ["Your pet", "Photos", "Style", "Print", "Details"] as const;
const STORAGE_KEY = "somnia-order-draft-v1";

interface Draft {
  step: number;
  petType: string;
  petName: string;
  photos: UploadedPhoto[];
  styleId: string;
  notes: string;
  productType: ProductOption["type"];
  sizeLabel: string;
  frameColor: string | null;
  email: string;
  customerName: string;
  phone: string;
  shipName: string;
  shipLine1: string;
  shipLine2: string;
  shipCity: string;
  shipState: string;
  shipPostalCode: string;
  shipCountryCode: string;
  couponCode: string;
  galleryConsent: boolean;
  acceptTerms: boolean;
}

const emptyDraft = (styleId: string): Draft => ({
  step: 0,
  petType: "",
  petName: "",
  photos: [],
  styleId,
  notes: "",
  productType: "FRAMED_PRINT",
  sizeLabel: "",
  frameColor: "black",
  email: "",
  customerName: "",
  phone: "",
  shipName: "",
  shipLine1: "",
  shipLine2: "",
  shipCity: "",
  shipState: "",
  shipPostalCode: "",
  shipCountryCode: businessRules.homeCountry,
  couponCode: "",
  galleryConsent: false,
  acceptTerms: false,
});

type Errors = Record<string, string>;

function collectErrors(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }): Errors {
  if (result.success || !result.error) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

/** A product with its selling price in every display currency (computed on the server). */
export type PricedProduct = ProductOption & { prices: Record<Currency, number> };

export function OrderWizard({ styles, products }: { styles: StyleSummary[]; products: PricedProduct[] }) {
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const preselected = styles.find((s) => s.slug === params.get("style"))?.id ?? "";
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(preselected));
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [quoting, startQuote] = useTransition();
  const [placing, startPlacing] = useTransition();
  const [hydrated, setHydrated] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Restore an unfinished order from this tab (survives refresh and the Stripe "back" button).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Draft;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage
        setDraft({ ...parsed, styleId: preselected || parsed.styleId, step: Math.min(parsed.step, 4) });
      } else {
        // New order: ship to the country the visitor is in, when we deliver there.
        const country = locatedCountry();
        if (country && country in shippingCountries) setDraft((d) => ({ ...d, shipCountryCode: country }));
      }
    } catch {
      /* ignore corrupt drafts */
    }
    setHydrated(true);
  }, [preselected]);

  useEffect(() => {
    if (!hydrated) return;
    // Object URLs don't survive a reload; keep everything else.
    const toSave = { ...draft, photos: draft.photos.map((p) => ({ ...p, previewUrl: undefined })) };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [draft, hydrated]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  // --- product selection ----------------------------------------------------
  const types = useMemo(() => [...new Set(products.map((p) => p.type))], [products]);
  const sizes = useMemo(
    () => [...new Map(products.filter((p) => p.type === draft.productType).map((p) => [p.sizeLabel, p])).values()],
    [products, draft.productType],
  );
  const sizeLabel = sizes.some((s) => s.sizeLabel === draft.sizeLabel) ? draft.sizeLabel : (sizes[1] ?? sizes[0])?.sizeLabel ?? "";
  const frames = useMemo(
    () => products.filter((p) => p.type === draft.productType && p.sizeLabel === sizeLabel && p.frameColor).map((p) => p.frameColor!),
    [products, draft.productType, sizeLabel],
  );
  const frameColor = draft.productType === "CANVAS" ? null : frames.includes(draft.frameColor ?? "") ? draft.frameColor : (frames[0] ?? null);
  const product = products.find(
    (p) => p.type === draft.productType && p.sizeLabel === sizeLabel && (p.frameColor ?? null) === frameColor,
  );
  const style = styles.find((s) => s.id === draft.styleId);
  const petSeed = draft.petType === "CAT" ? "cat" : "dog";
  // Prices follow the shipping country (initially the visitor's own country).
  const currency = currencyForCountry(draft.shipCountryCode);

  // --- live quote on the details step -----------------------------------------
  useEffect(() => {
    if (draft.step !== 4 || !product) return;
    const productId = product.id;
    startQuote(async () => {
      // The server prices in the shipping country's currency (INR for India, else USD).
      const q = await getQuoteAction({ productId, countryCode: draft.shipCountryCode, couponCode: appliedCoupon || undefined });
      if (q.ok) setQuote(q);
      else setFormError(q.error);
    });
  }, [draft.step, product, draft.shipCountryCode, appliedCoupon]);

  // --- navigation -------------------------------------------------------------
  function validate(step: number): boolean {
    const checks = [
      () => petStep.safeParse(draft),
      () => photosStep.safeParse({ photos: draft.photos.filter((p) => p.receipt).map((p) => p.receipt!) }),
      () => styleStep.safeParse(draft),
      () => productStep.safeParse({ productId: product?.id ?? "" }),
      () => detailsStep.safeParse(draft),
    ];
    const result = checks[step]();
    let errs = collectErrors(result);
    if (step === 1 && draft.photos.some((p) => p.status === "uploading" || p.status === "checking")) {
      errs = { photos: "Please wait for your photos to finish uploading." };
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function go(step: number) {
    if (step > draft.step && !validate(draft.step)) return;
    setFormError(null);
    update({ step });
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function placeOrder() {
    if (!validate(4) || !product) return;
    setFormError(null);
    startPlacing(async () => {
      const result = await placeOrderAction({
        petType: draft.petType as (typeof PET_TYPES)[number],
        petName: draft.petName,
        photos: draft.photos.filter((p) => p.receipt).map((p) => p.receipt!),
        styleId: draft.styleId,
        notes: draft.notes,
        productId: product.id,
        email: draft.email,
        customerName: draft.customerName,
        phone: draft.phone,
        shipName: draft.shipName,
        shipLine1: draft.shipLine1,
        shipLine2: draft.shipLine2,
        shipCity: draft.shipCity,
        shipState: draft.shipState,
        shipPostalCode: draft.shipPostalCode,
        shipCountryCode: draft.shipCountryCode,
        couponCode: appliedCoupon || undefined,
        galleryConsent: draft.galleryConsent,
        acceptTerms: draft.acceptTerms as true,
      });
      if (!result.ok) {
        setFormError(result.error);
        if (result.field === "photos") update({ step: 1 });
        return;
      }
      sessionStorage.removeItem(STORAGE_KEY);
      window.location.assign(result.checkoutUrl);
    });
  }

  const cancelled = params.get("cancelled") === "1";

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-16">
      <div className="flex min-w-0 flex-col gap-10">
        {/* Progress */}
        <nav aria-label="Order progress">
          <ol className="flex flex-wrap gap-x-2 gap-y-3">
            {STEPS.map((label, i) => (
              <li key={label} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={i > draft.step}
                  onClick={() => go(i)}
                  aria-current={i === draft.step ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-pill px-3 py-1.5 text-sm transition-colors",
                    i === draft.step ? "bg-gold-400 text-ink-950" : i < draft.step ? "text-gold-300 hover:bg-ink-800" : "text-cream-400",
                  )}
                >
                  <span className="font-display text-base">{i + 1}</span> {label}
                </button>
                {i < STEPS.length - 1 && <span aria-hidden className="h-px w-4 bg-ink-600" />}
              </li>
            ))}
          </ol>
        </nav>

        {cancelled && draft.step === 4 && <FormMessage tone="error">Payment was cancelled. Your details are saved; you can try again.</FormMessage>}
        {formError && <FormMessage tone="error">{formError}</FormMessage>}

        <AnimatePresence mode="wait">
          <motion.section
            key={draft.step}
            initial={reduce ? false : { opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? undefined : { opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: easing.dream }}
            className="flex flex-col gap-8"
            aria-labelledby="step-heading"
          >
            {draft.step === 0 && (
              <>
                <StepHeading ref={headingRef} eyebrow="Step 1 of 5" title="Who are we dreaming of?" />
                <fieldset className="flex flex-col gap-3">
                  <legend className="mb-3 text-sm text-cream-200">Your pet is a…</legend>
                  <div className="flex flex-wrap gap-2">
                    {PET_TYPES.map((t) => (
                      <label key={t} className={cn("cursor-pointer rounded-pill px-5 py-2.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-400", draft.petType === t ? "bg-gold-400 text-ink-950" : "border-hairline text-cream-100 hover:border-gold-400")}>
                        <input type="radio" name="petType" value={t} checked={draft.petType === t} onChange={() => update({ petType: t })} className="sr-only" />
                        {petTypeLabels[t]}
                      </label>
                    ))}
                  </div>
                  {errors.petType && <p role="alert" className="text-sm text-danger">{errors.petType}</p>}
                </fieldset>
                <Field label="Their name" htmlFor="petName" error={errors.petName} className="max-w-md">
                  <Input id="petName" value={draft.petName} maxLength={60} onChange={(e) => update({ petName: e.target.value })} aria-invalid={!!errors.petName} placeholder="e.g. Biscuit" />
                </Field>
              </>
            )}

            {draft.step === 1 && (
              <>
                <StepHeading ref={headingRef} eyebrow="Step 2 of 5" title={`Photos of ${draft.petName || "your pet"}`} description={`Upload ${businessRules.uploads.minPhotos}–${businessRules.uploads.maxPhotos} photos. We'll use them to capture their face, markings and personality.`} />
                <PhotoUploader photos={draft.photos} onChange={(photos) => setDraft((d) => ({ ...d, photos: typeof photos === "function" ? photos(d.photos) : photos }))} />
                {errors.photos && <p role="alert" className="text-sm text-danger">{errors.photos}</p>}
              </>
            )}

            {draft.step === 2 && (
              <>
                <StepHeading ref={headingRef} eyebrow="Step 3 of 5" title="Choose their dream-world" />
                <div role="radiogroup" aria-label="Style" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {styles.map((s) => (
                    <label key={s.id} className={cn("group relative cursor-pointer overflow-hidden rounded-card border-2 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-400", draft.styleId === s.id ? "border-gold-400 shadow-glow-gold" : "border-transparent")}>
                      <input type="radio" name="style" value={s.id} checked={draft.styleId === s.id} onChange={() => update({ styleId: s.id })} className="sr-only" />
                      <div className="relative aspect-[3/4]">
                        {s.cover.kind === "url" ? <ArtImage image={s.cover} alt="" sizes="200px" /> : <DreamArt seed={`${s.slug}:${petSeed}:pick`} hideLabel />}
                        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent" />
                      </div>
                      <span className="absolute inset-x-3 bottom-3 font-display text-xl text-cream-50">{s.name}</span>
                    </label>
                  ))}
                </div>
                {errors.styleId && <p role="alert" className="text-sm text-danger">{errors.styleId}</p>}
                {style && <p className="text-cream-300">{style.description}</p>}
                <Field label="Notes for the artist (optional)" htmlFor="notes" hint="Personality, favourite toy, colours to include or avoid, which photo shows them best…">
                  <Textarea id="notes" value={draft.notes} maxLength={2000} onChange={(e) => update({ notes: e.target.value })} />
                </Field>
              </>
            )}

            {draft.step === 3 && (
              <>
                <StepHeading ref={headingRef} eyebrow="Step 4 of 5" title="Choose your print" />
                <div role="radiogroup" aria-label="Product" className="grid gap-3 sm:grid-cols-2">
                  {types.map((t) => (
                    <label key={t} className={cn("cursor-pointer rounded-card border p-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-400", draft.productType === t ? "border-gold-400 bg-ink-800" : "border-ink-600 hover:border-gold-400/60")}>
                      <input type="radio" name="productType" checked={draft.productType === t} onChange={() => update({ productType: t })} className="sr-only" />
                      <span className="font-display text-2xl text-cream-50">{productTypeLabels[t]}</span>
                      <span className="mt-1 block text-sm text-cream-300">{t === "CANVAS" ? "Gallery-wrapped, ready to hang" : "Matted, glazed, solid wood frame"}</span>
                    </label>
                  ))}
                </div>
                <fieldset>
                  <legend className="mb-3 text-sm text-cream-200">Size</legend>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => (
                      <label key={s.sizeLabel} className={cn("cursor-pointer rounded-pill px-5 py-2.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-400", sizeLabel === s.sizeLabel ? "bg-gold-400 text-ink-950" : "border-hairline text-cream-100 hover:border-gold-400")}>
                        <input type="radio" name="size" checked={sizeLabel === s.sizeLabel} onChange={() => update({ sizeLabel: s.sizeLabel })} className="sr-only" />
                        {s.sizeLabel}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {frames.length > 0 && (
                  <fieldset>
                    <legend className="mb-3 text-sm text-cream-200">Frame colour</legend>
                    <div className="flex flex-wrap gap-3">
                      {frames.map((f) => (
                        <label key={f} className={cn("flex cursor-pointer items-center gap-3 rounded-pill border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-400", frameColor === f ? "border-gold-400 text-cream-50" : "border-ink-600 text-cream-200 hover:border-gold-400/60")}>
                          <input type="radio" name="frame" checked={frameColor === f} onChange={() => update({ frameColor: f })} className="sr-only" />
                          <span aria-hidden className={cn("h-5 w-5 rounded-full border border-white/20", f === "black" && "bg-[#111]", f === "white" && "bg-[#f4f1ea]", f === "natural" && "bg-[#b88550]")} />
                          {frameColorLabels[f] ?? f}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                {errors.productId && <p role="alert" className="text-sm text-danger">{errors.productId}</p>}
                {product && (
                  <p className="text-cream-300">
                    <span className="font-display text-4xl text-gold-300">{formatMoney(product.prices[currency], currency)}</span>{" "}
                    <span className="text-sm">+ shipping, calculated next</span>
                  </p>
                )}
              </>
            )}

            {draft.step === 4 && (
              <>
                <StepHeading ref={headingRef} eyebrow="Step 5 of 5" title="Where should it go?" />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Your name" htmlFor="customerName" error={errors.customerName}>
                    <Input id="customerName" autoComplete="name" value={draft.customerName} onChange={(e) => update({ customerName: e.target.value, shipName: draft.shipName || e.target.value })} aria-invalid={!!errors.customerName} />
                  </Field>
                  <Field label="Email" htmlFor="email" hint="Your private order link and preview are sent here." error={errors.email}>
                    <Input id="email" type="email" autoComplete="email" value={draft.email} onChange={(e) => update({ email: e.target.value })} aria-invalid={!!errors.email} />
                  </Field>
                </div>
                <fieldset className="grid gap-5 sm:grid-cols-2">
                  <legend className="mb-4 font-display text-2xl text-cream-50">Shipping address</legend>
                  <Field label="Recipient name" htmlFor="shipName" error={errors.shipName}>
                    <Input id="shipName" autoComplete="shipping name" value={draft.shipName} onChange={(e) => update({ shipName: e.target.value })} aria-invalid={!!errors.shipName} />
                  </Field>
                  <Field label="Phone (for the courier, optional)" htmlFor="phone">
                    <Input id="phone" type="tel" autoComplete="tel" value={draft.phone} onChange={(e) => update({ phone: e.target.value })} />
                  </Field>
                  <Field label="Address line 1" htmlFor="shipLine1" error={errors.shipLine1} className="sm:col-span-2">
                    <Input id="shipLine1" autoComplete="shipping address-line1" value={draft.shipLine1} onChange={(e) => update({ shipLine1: e.target.value })} aria-invalid={!!errors.shipLine1} />
                  </Field>
                  <Field label="Address line 2 (optional)" htmlFor="shipLine2" className="sm:col-span-2">
                    <Input id="shipLine2" autoComplete="shipping address-line2" value={draft.shipLine2} onChange={(e) => update({ shipLine2: e.target.value })} />
                  </Field>
                  <Field label="City" htmlFor="shipCity" error={errors.shipCity}>
                    <Input id="shipCity" autoComplete="shipping address-level2" value={draft.shipCity} onChange={(e) => update({ shipCity: e.target.value })} aria-invalid={!!errors.shipCity} />
                  </Field>
                  <Field label="State / county" htmlFor="shipState">
                    <Input id="shipState" autoComplete="shipping address-level1" value={draft.shipState} onChange={(e) => update({ shipState: e.target.value })} />
                  </Field>
                  <Field label="Postal code" htmlFor="shipPostalCode" error={errors.shipPostalCode}>
                    <Input id="shipPostalCode" autoComplete="shipping postal-code" value={draft.shipPostalCode} onChange={(e) => update({ shipPostalCode: e.target.value })} aria-invalid={!!errors.shipPostalCode} />
                  </Field>
                  <Field label="Country" htmlFor="shipCountryCode" error={errors.shipCountryCode}>
                    <Select id="shipCountryCode" autoComplete="shipping country" value={draft.shipCountryCode} onChange={(e) => update({ shipCountryCode: e.target.value })}>
                      {Object.entries(shippingCountries).map(([code, name]) => (
                        <option key={code} value={code}>{name}</option>
                      ))}
                    </Select>
                  </Field>
                </fieldset>

                <div className="flex flex-col gap-2">
                  <label htmlFor="couponCode" className="text-sm text-cream-200">Gift or discount code</label>
                  <div className="flex max-w-md gap-2">
                    <Input id="couponCode" value={draft.couponCode} onChange={(e) => update({ couponCode: e.target.value })} autoCapitalize="characters" />
                    <Button variant="secondary" onClick={() => setAppliedCoupon(draft.couponCode.trim())} disabled={!draft.couponCode.trim() || quoting}>
                      Apply
                    </Button>
                  </div>
                  {appliedCoupon && quote?.couponError && <p role="alert" className="text-sm text-danger">{quote.couponError}</p>}
                  {appliedCoupon && quote && !quote.couponError && quote.discountCents > 0 && <p className="text-sm text-success">Code applied.</p>}
                </div>

                <div className="flex flex-col gap-4 rounded-card border-hairline bg-ink-900/50 p-5">
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-cream-200">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-gold-400" checked={draft.galleryConsent} onChange={(e) => update({ galleryConsent: e.target.checked })} />
                    <span>Yes, you may feature my finished artwork in the public gallery (optional; we never show your photos or personal details).</span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-cream-200">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-gold-400" checked={draft.acceptTerms} onChange={(e) => update({ acceptTerms: e.target.checked })} aria-invalid={!!errors.acceptTerms} />
                    <span>
                      I understand this is a custom-made item and can&apos;t be returned (damaged items are reprinted free), and I agree to the{" "}
                      <a href="/terms" target="_blank" className="text-gold-300 underline underline-offset-4">terms</a>.
                    </span>
                  </label>
                  {errors.acceptTerms && <p role="alert" className="text-sm text-danger">{errors.acceptTerms}</p>}
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-4 border-t border-ink-700 pt-8">
          {draft.step > 0 ? (
            <Button variant="ghost" onClick={() => go(draft.step - 1)}>← Back</Button>
          ) : (
            <span />
          )}
          {draft.step < 4 ? (
            <Button size="lg" onClick={() => go(draft.step + 1)}>Continue →</Button>
          ) : (
            <Button size="lg" onClick={placeOrder} disabled={placing || quoting || !quote}>
              {placing ? "Creating your order…" : quote ? `Pay ${formatMoney(quote.totalCents, quote.currency)} securely` : "Calculating…"}
            </Button>
          )}
        </div>
        {draft.step === 4 && <PaymentBadges className="items-end text-right [&_ul]:justify-end" />}
      </div>

      {/* Live preview and summary */}
      <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start" aria-label="Your commission">
        <WallMockup tone={draft.productType === "CANVAS" ? "none" : ((frameColor as "black" | "white" | "natural") ?? "black")} scale={product ? Math.min(0.5, 0.18 + (product.widthMm / 610) * 0.3) : 0.32}>
          {style?.cover.kind === "url" ? <ArtImage image={style.cover} alt="" sizes="300px" /> : <DreamArt seed={`${style?.slug ?? "dreamscape"}:${petSeed}:mock`} hideLabel />}
        </WallMockup>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-cream-400">Pet</dt>
          <dd className="text-right text-cream-100">{draft.petName || "–"}{draft.petType && ` · ${petTypeLabels[draft.petType as keyof typeof petTypeLabels]}`}</dd>
          <dt className="text-cream-400">Photos</dt>
          <dd className="text-right text-cream-100">{draft.photos.filter((p) => p.receipt).length}</dd>
          <dt className="text-cream-400">Style</dt>
          <dd className="text-right text-cream-100">{style?.name ?? "–"}</dd>
          <dt className="text-cream-400">Print</dt>
          <dd className="text-right text-cream-100">
            {product ? `${productTypeLabels[product.type]}, ${product.sizeLabel}${product.frameColor ? `, ${frameColorLabels[product.frameColor]}` : ""}` : "–"}
          </dd>
        </dl>
        {draft.step === 4 && (
          <div className="flex flex-col gap-2 border-t border-ink-700 pt-4 text-sm" aria-live="polite" aria-busy={quoting}>
            {quote ? (
              <>
                <Row label="Artwork & print" value={formatMoney(quote.itemPriceCents, quote.currency)} />
                {quote.discountCents > 0 && <Row label="Discount" value={`−${formatMoney(quote.discountCents, quote.currency)}`} />}
                <Row label="Shipping" value={formatMoney(quote.shippingPriceCents, quote.currency)} />
                <div className="mt-2 flex items-baseline justify-between border-t border-ink-700 pt-3">
                  <span className="text-cream-200">Total</span>
                  <span className={cn("font-display text-3xl text-gold-300 transition-opacity", quoting && "opacity-50")}>{formatMoney(quote.totalCents, quote.currency)}</span>
                </div>
                <p className="text-xs text-cream-400">Estimated delivery: {quote.estimate}</p>
              </>
            ) : (
              <p className="text-cream-400">Calculating shipping…</p>
            )}
          </div>
        )}
        <ul className="flex flex-col gap-1 text-xs text-cream-400">
          <li>✦ You approve a watermarked preview before anything is printed</li>
          <li>✦ {businessRules.freeRevisions} free revisions included</li>
          <li>✦ Secure payment by Stripe</li>
        </ul>
      </aside>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-cream-400">{label}</span>
      <span className="text-cream-100">{value}</span>
    </div>
  );
}

function StepHeading({
  ref,
  eyebrow,
  title,
  description,
}: {
  ref: React.Ref<HTMLHeadingElement>;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs uppercase tracking-eyebrow text-gold-400">{eyebrow}</p>
      <h1 id="step-heading" ref={ref} tabIndex={-1} className="text-display-md focus:outline-none">
        {title}
      </h1>
      {description && <p className="max-w-2xl text-cream-300">{description}</p>}
    </div>
  );
}
