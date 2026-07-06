import { Trash2 } from "lucide-react";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { formatPrice, getCartWithItems } from "~/server/shop";

import { checkoutCart, removeFromCart } from "../actions";

export const metadata = { title: "Cart" };
export const dynamic = "force-dynamic";

/** [module: shop] Cart page — line items + Stripe Checkout. */
export default async function CartPage() {
  const { items, totalCents } = await getCartWithItems().catch(() => ({
    items: [],
    totalCents: 0,
  }));

  if (items.length === 0) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Button asChild>
          <Link href="/shop">Browse the shop</Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Cart</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Qty</TableHead>
            <TableHead>Price</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const removeAction = removeFromCart.bind(null, item.id);
            return (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.product.name}
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>
                  {formatPrice(
                    item.product.priceCents * item.quantity,
                    item.product.currency,
                  )}
                </TableCell>
                <TableCell>
                  <form action={removeAction}>
                    <Button type="submit" variant="ghost" size="icon">
                      <Trash2 className="size-4" />
                      <span className="sr-only">Remove</span>
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-lg font-semibold">
          Total: {formatPrice(totalCents)}
        </p>
        <form action={checkoutCart}>
          <Button type="submit" size="lg">
            Checkout
          </Button>
        </form>
      </div>
    </section>
  );
}
