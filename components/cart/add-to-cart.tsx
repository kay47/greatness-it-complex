"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import type { Choice } from "@/lib/options";
import { Quantity } from "./quantity";

type Props = {
  product: { slug: string; name: string };
  choice?: Choice;
  soldOut: boolean;
  withQuantity?: boolean;
};

export function AddToCart({ product, choice, soldOut, withQuantity }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (soldOut)
    return <p className="grid min-h-11 place-items-center rounded-full bg-tile px-4 text-sm font-medium text-muted">Out of stock</p>;

  function add() {
    addToCart({ slug: product.slug, ...choice, quantity });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div>
      <div className="flex items-center gap-2.5">
        {withQuantity && <Quantity value={quantity} label={product.name} min={1} onChange={setQuantity} />}
        <button
          type="button"
          onClick={add}
          aria-label={`Add ${product.name} to cart`}
          className={buttonClass(added ? "navy" : withQuantity ? "primary" : "outline", `flex-1 ${withQuantity ? "" : "px-3 text-sm"}`)}
        >
          {added ? <Check aria-hidden="true" className="size-4" /> : <ShoppingCart aria-hidden="true" className="size-4" />}
          {added ? "Added" : "Add to cart"}
        </button>
      </div>
      <p role="status" className={withQuantity ? "min-h-9" : "sr-only"}>
        {added && (
          <>
            <span className="sr-only">{product.name} added. </span>
            {withQuantity && (
              <Link href="/cart" className="inline-block py-1.5 font-semibold text-blue underline underline-offset-4">
                View cart and order
              </Link>
            )}
          </>
        )}
      </p>
    </div>
  );
}
