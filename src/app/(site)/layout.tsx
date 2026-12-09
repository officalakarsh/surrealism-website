import { CursorGlow } from "@/components/motion/cursor-glow";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

/** Public storefront chrome: header, footer and ambient cursor glow. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <CursorGlow />
      <main id="main" className="relative z-[2] flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
