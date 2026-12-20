"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import { type Choice, choiceLabel } from "@/lib/options";
import { Quantity } from "./quantity";

const PAUSE = 1200;

type Props = {
  product: { slug: string; name: string };
  choice?: Choice;
  soldOut: boolean;
  withQuantity?: boolean;
};

export function AddToCart({ product, choice, soldOut, withQuantity }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const lastTap = useRef(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), PAUSE);
    return () => clearTimeout(timer);
  }, [added]);

  if (soldOut)
    return <p className="grid min-h-11 place-items-center rounded-full bg-tile px-4 text-sm font-medium text-muted">Out of stock</p>;

  function add(event: React.MouseEvent) {
    // A second tap straight after the first is nearly always a mistake.
    if (lastTap.current && event.timeStamp - lastTap.current < PAUSE) return;
    lastTap.current = event.timeStamp;
    const label = choice && choiceLabel(choice);
    addToCart({ slug: product.slug, ...choice, quantity }, product.name + (label ? ` (${label})` : ""));
    setAdded(true);
  }

  return (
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
  );
}
