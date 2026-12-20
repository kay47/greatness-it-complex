"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart, useLastAdded } from "@/lib/cart";

export function CartLink({ className }: { className: string }) {
  const count = useCart().reduce((sum, l) => sum + l.quantity, 0);
  const added = useLastAdded();
  return (
    <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className={`relative ${className}`}>
      {/* A new key restarts the bump each time something is added. */}
      <span key={added?.id ?? 0} className={`relative block ${added ? "cart-bump" : ""}`}>
        <ShoppingCart aria-hidden="true" className="size-5" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-2.5 -top-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[0.7rem] font-bold leading-none text-ink"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
    </Link>
  );
}
