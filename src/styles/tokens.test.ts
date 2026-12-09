/**
 * Keeps tokens.ts (JS) in sync with tokens.css (the styling source of truth).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { colors, easing } from "./tokens";

const css = readFileSync(join(__dirname, "tokens.css"), "utf8");

function cssVar(name: string): string | undefined {
  return css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim();
}

describe("design tokens", () => {
  for (const [family, shades] of Object.entries(colors)) {
    for (const [shade, hex] of Object.entries(shades)) {
      it(`color ${family}-${shade} matches tokens.css`, () => {
        expect(cssVar(`color-${family}-${shade}`)?.toLowerCase()).toBe(hex.toLowerCase());
      });
    }
  }

  for (const [name, curve] of Object.entries(easing)) {
    it(`easing ${name} matches tokens.css`, () => {
      expect(cssVar(`ease-${name}`)).toBe(`cubic-bezier(${curve.join(", ")})`);
    });
  }
});
