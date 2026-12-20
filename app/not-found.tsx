import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="shell py-24 text-center sm:py-32">
        <h1 className="h-page">We can’t find that page</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">It may have been moved or removed. Try the product list instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/products">Browse products</Button>
          <Button href="/" variant="outline">
            Go to the homepage
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
