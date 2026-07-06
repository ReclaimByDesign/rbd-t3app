import { notFound } from "next/navigation";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { formatPrice, getProductBySlug } from "~/server/shop";

import { addToCart } from "../../actions";

export const dynamic = "force-dynamic";

/** [module: shop] Product detail page with add-to-cart. */
export default async function ProductPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();

  const addAction = addToCart.bind(null, product.id);

  return (
    <section className="mx-auto grid max-w-4xl gap-8 px-4 py-12 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center rounded-xl bg-muted">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="size-full rounded-xl object-cover"
          />
        ) : (
          <span className="text-sm text-muted-foreground">No image</span>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <Badge variant="secondary" className="w-fit">
          {formatPrice(product.priceCents, product.currency)}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="text-muted-foreground">{product.description}</p>
        <form action={addAction}>
          <Button type="submit" size="lg">
            Add to cart
          </Button>
        </form>
      </div>
    </section>
  );
}
