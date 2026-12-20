"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";

export function NewsletterForm({ endpoint }: { endpoint: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error();
      form.reset();
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-lg">
      <label htmlFor="newsletter-email" className="mb-2 block font-medium">
        Email address
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-12 min-w-0 flex-[1_1_220px] rounded-full border border-line px-5"
        />
        <button type="submit" disabled={status === "sending"} className={buttonClass("navy")}>
          {status === "sending" ? "Subscribing" : "Subscribe"}
        </button>
      </div>
      <p role="status" className="mt-2 text-sm">
        {status === "done" && "You are subscribed."}
        {status === "failed" && "That did not go through. Check your connection and try again."}
      </p>
    </form>
  );
}
