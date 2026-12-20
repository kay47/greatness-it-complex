"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";

export function CartLink({ className }: { className: string }) {
  const count = useCart().reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className={`relative ${className}`}>
      <ShoppingCart aria-hidden="true" className="size-5" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[0.7rem] font-bold leading-none"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
