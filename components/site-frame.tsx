import { DemoRibbon } from "@/components/demo-ribbon";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-[1360px] pb-24">
        <SiteHeader />
        <main id="contenu">{children}</main>
        <SiteFooter />
      </div>
      <DemoRibbon />
    </>
  );
}
