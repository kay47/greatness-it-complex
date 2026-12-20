"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/orders";

type Props = { value: number; label: string; min?: number; onChange: (value: number) => void };

export function Quantity({ value, label, min = 0, onChange }: Props) {
  const button = "grid size-10 place-items-center rounded-full hover:bg-tile disabled:cursor-default disabled:opacity-30";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full border border-line p-0.5">
      <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <input
        aria-label="Quantity"
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const next = Number(e.target.value.replace(/\D/g, ""));
          if (next) onChange(Math.min(MAX_QUANTITY, next));
        }}
        onFocus={(e) => e.target.select()}
        className="w-9 bg-transparent text-center font-semibold"
      />
      <button type="button" aria-label="One more" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} className={button}>
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
