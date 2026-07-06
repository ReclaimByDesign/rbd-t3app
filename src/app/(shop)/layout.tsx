import { SiteFooter } from "~/components/site-footer";
import { SiteHeader } from "~/components/site-header";

/** [module: shop] Storefront shell — reuses the shared site chrome. */
export default function ShopLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
