"use client";

import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { businessRules } from "@/config/site";
import { cn } from "@/lib/cn";

export interface UploadedPhoto {
  id: string;
  name: string;
  status: "uploading" | "checking" | "done" | "error";
  progress: number;
  error?: string;
  /** Signed server receipt, sent with the order. */
  receipt?: string;
  widthPx?: number;
  heightPx?: number;
  /** Local object URL for the thumbnail (not persisted across reloads). */
  previewUrl?: string;
}

const rules = businessRules.uploads;
const MB = 1024 * 1024;

/** Types browsers often leave blank (e.g. HEIC on Windows/Chrome), guessed from the extension. */
const TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
  gif: "image/gif",
};

function contentTypeOf(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return TYPE_BY_EXTENSION[ext] ?? "";
}

/** Browsers other than Safari can't display HEIC, so we show the file name instead. */
const canPreview = (type: string) => !/hei[cf]/.test(type);

function putWithProgress(url: string, file: File, headers: Record<string, string>, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

export function PhotoUploader({
  photos,
  onChange,
}: {
  photos: UploadedPhoto[];
  onChange: Dispatch<SetStateAction<UploadedPhoto[]>>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const remaining = rules.maxPhotos - photos.length;

  const patch = (id: string, p: Partial<UploadedPhoto>) =>
    onChange((list) => list.map((x) => (x.id === id ? { ...x, ...p } : x)));

  async function uploadOne(file: File, id: string) {
    const fail = (error: string) => patch(id, { status: "error", error });
    const contentType = contentTypeOf(file);
    if (!(rules.acceptedMimeTypes as readonly string[]).includes(contentType)) {
      return fail("That doesn't look like a photo. Please choose a JPEG, PNG, HEIC or WebP image.");
    }
    if (file.size > rules.maxBytes) return fail(`This photo is over ${rules.maxBytes / MB} MB.`);

    try {
      const presign = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType, size: file.size }),
      });
      const signed = await presign.json();
      if (!presign.ok) return fail(signed.error ?? "Upload failed.");

      await putWithProgress(signed.uploadUrl, file, signed.headers, (p) => patch(id, { progress: p }));
      patch(id, { status: "checking", progress: 1 });

      const done = await fetch("/api/uploads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: signed.key, filename: file.name }),
      });
      const result = await done.json();
      if (!done.ok) return fail(result.error ?? "We couldn't check that photo.");
      patch(id, { status: "done", receipt: result.receipt, widthPx: result.widthPx, heightPx: result.heightPx });
    } catch (err) {
      fail(err instanceof Error ? err.message : "Upload failed. Please try again.");
    }
  }

  function addFiles(files: FileList | File[]) {
    const list = Array.from(files).slice(0, Math.max(0, remaining));
    const added = list.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      status: "uploading" as const,
      progress: 0,
      previewUrl: canPreview(contentTypeOf(file)) ? URL.createObjectURL(file) : undefined,
    }));
    onChange((current) => [...current, ...added]);
    list.forEach((file, i) => void uploadOne(file, added[i].id));
  }

  function remove(id: string) {
    onChange((list) => {
      const item = list.find((p) => p.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return list.filter((p) => p.id !== id);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (remaining > 0) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-4 rounded-card border-2 border-dashed px-6 py-12 text-center transition-colors",
          dragging ? "border-gold-400 bg-gold-400/5" : "border-ink-600 bg-ink-900/40",
          remaining <= 0 && "opacity-50",
        )}
      >
        <svg viewBox="0 0 48 48" className="h-12 w-12 text-gold-400" aria-hidden>
          <rect x="6" y="10" width="36" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17" cy="20" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="m8 34 11-10 8 7 5-4 9 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <p className="font-display text-2xl text-cream-50">Drop photos here</p>
        <p className="text-sm text-cream-300">
          Any photo straight from your phone or camera · {remaining > 0 ? `${remaining} more allowed` : "maximum reached"}
        </p>
        <button
          type="button"
          disabled={remaining <= 0}
          onClick={() => inputRef.current?.click()}
          className="rounded-pill border-hairline px-5 py-2 text-sm text-cream-50 hover:border-gold-400"
        >
          Choose photos
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={[...rules.acceptedMimeTypes, ".heic", ".heif"].join(",")}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose photos"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {photos.map((p) => (
            <li key={p.id} className="flex flex-col gap-2">
              <div className="relative aspect-square overflow-hidden rounded-card border border-ink-600 bg-ink-800">
                {p.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
                  <img src={p.previewUrl} alt={`Photo ${p.name}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center p-2 text-center text-xs text-cream-400">{p.name}</div>
                )}
                {(p.status === "uploading" || p.status === "checking") && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink-950/70 text-xs text-cream-100">
                    {p.status === "uploading" ? `${Math.round(p.progress * 100)}%` : "Checking…"}
                    <div className="h-1 w-3/4 overflow-hidden rounded-pill bg-ink-600">
                      <div className="h-full bg-gold-400 transition-all" style={{ width: `${p.progress * 100}%` }} />
                    </div>
                  </div>
                )}
                {p.status === "done" && (
                  <span className="absolute left-2 top-2 rounded-pill bg-success px-2 py-0.5 text-[10px] font-medium text-ink-950">✓ Ready</span>
                )}
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink-950/80 text-cream-50 hover:bg-danger"
                  aria-label={`Remove ${p.name}`}
                >
                  ×
                </button>
              </div>
              {p.status === "error" && (
                <p role="alert" className="text-xs text-danger">
                  {p.error}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-4 rounded-card border-hairline bg-ink-900/40 p-6 sm:grid-cols-3">
        {[
          ["Face visible", "Eye-level, looking towards the camera, eyes in focus."],
          ["Good light", "Natural daylight near a window; avoid flash and heavy shadows."],
          ["True colours", "No filters. Include one photo that shows their markings clearly."],
        ].map(([title, body]) => (
          <div key={title}>
            <p className="text-sm font-medium text-gold-300">{title}</p>
            <p className="mt-1 text-sm text-cream-300">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
