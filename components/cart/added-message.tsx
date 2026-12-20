"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useLastAdded } from "@/lib/cart";

const SHOWN_FOR = 3500;

/** The short message that pops up after something is added to the cart. */
export function AddedMessage() {
  const added = useLastAdded();
  const [dismissed, setDismissed] = useState(0);
  const open = added !== null && added.id !== dismissed;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setDismissed(added.id), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-4 left-4 right-20 z-50 sm:bottom-auto sm:left-auto sm:right-6 sm:top-[76px] sm:w-80"
    >
      {open && (
        <div
          key={added.id}
          className="message-in pointer-events-auto flex items-center gap-3 rounded-tile bg-navy-deep py-2 pl-3 pr-4 text-white shadow-xl shadow-navy-deep/30"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-orange text-ink">
            <Check aria-hidden="true" className="size-4" strokeWidth={3} />
          </span>
          <span className="min-w-0 flex-1 text-sm">
            <span className="block font-semibold">Added to cart</span>
            <span className="block truncate text-white/80">
              {added.quantity > 1 && `${added.quantity} x `}
              {added.name}
            </span>
          </span>
          <Link
            href="/cart"
            onClick={() => setDismissed(added.id)}
            className="shrink-0 py-2 text-sm font-semibold underline decoration-orange decoration-2 underline-offset-4"
          >
            View cart
          </Link>
        </div>
      )}
    </div>
  );
}
