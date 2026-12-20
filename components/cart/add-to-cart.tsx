"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import type { Availability } from "@/lib/types";
import { Quantity } from "./quantity";

type Props = { product: { slug: string; name: string; availability: Availability }; withQuantity?: boolean };

export function AddToCart({ product, withQuantity }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (product.availability === "out-of-stock")
    return <p className="grid min-h-11 place-items-center rounded-full bg-tile px-4 text-sm font-medium text-muted">Out of stock</p>;

  function add() {
    addToCart(product.slug, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className={withQuantity ? "flex flex-wrap items-center gap-3" : ""}>
      {withQuantity && <Quantity value={quantity} label={product.name} min={1} onChange={setQuantity} />}
      <button
        type="button"
        onClick={add}
        aria-label={`Add ${product.name} to cart`}
        className={buttonClass(added ? "navy" : withQuantity ? "primary" : "outline", withQuantity ? "" : "w-full px-3 text-sm")}
      >
        {added ? <Check aria-hidden="true" className="size-4" /> : <ShoppingCart aria-hidden="true" className="size-4" />}
        {added ? "Added" : "Add to cart"}
      </button>
      <span role="status" className={withQuantity ? "" : "sr-only"}>
        {added && (
          <>
            <span className="sr-only">{product.name} added. </span>
            {withQuantity && (
              <Link href="/cart" className="inline-block py-2 font-semibold text-blue underline underline-offset-4">
                View cart
              </Link>
            )}
          </>
        )}
      </span>
    </div>
  );
}
