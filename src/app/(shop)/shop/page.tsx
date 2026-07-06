import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { formatPrice, listProducts } from "~/server/shop";

export const metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

/** [module: shop] Product grid — the vercel/commerce storefront shape on Supabase. */
export default async function ShopPage() {
  let items: Awaited<ReturnType<typeof listProducts>> = [];
  let dbReady = true;
  try {
    items = await listProducts();
  } catch {
    dbReady = false;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shop</h1>
          <p className="text-muted-foreground">
            Catalog, cart, and orders on your own Postgres — no Shopify.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/cart">
            <ShoppingCart className="size-4" /> Cart
          </Link>
        </Button>
      </div>

      {!dbReady && (
        <p className="text-muted-foreground">
          Database unreachable — run <code>./start-database.sh</code>,{" "}
          <code>pnpm db:push</code>, then <code>pnpm db:seed</code> for sample
          products.
        </p>
      )}
      {dbReady && items.length === 0 && (
        <p className="text-muted-foreground">
          No products yet — run <code>pnpm db:seed</code> for samples.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <Link key={p.id} href={`/shop/${p.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-start justify-between gap-2">
                  {p.name}
                  <Badge variant="secondary">
                    {formatPrice(p.priceCents, p.currency)}
                  </Badge>
                </CardTitle>
                <CardDescription className="line-clamp-2">
                  {p.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <span className="text-sm font-medium text-primary">
                  View product →
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
