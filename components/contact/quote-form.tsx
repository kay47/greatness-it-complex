"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { WhatsappIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/whatsapp";

type Props = {
  business: string;
  endpoint: string;
  email: string;
  whatsapp: string;
  customerTypes: string[];
  products: { name: string; slug: string }[];
  services: string[];
};
type Channel = "endpoint" | "email" | "whatsapp";
type Errors = Partial<Record<string, string>>;
type Status = { kind: "sending" | "success" | "error"; text: string; link?: string } | null;

const labels: Record<string, string> = {
  business: "Business or customer name",
  contact: "Contact person",
  telephone: "Telephone",
  email: "Email",
  customerType: "Type of customer",
  product: "Product or service",
  quantity: "Quantity",
  details: "Details",
};

function validate(data: Record<string, string>): Errors {
  const errors: Errors = {};
  if (!data.contact) errors.contact = "Enter your name.";
  if (!data.telephone && !data.email) errors.telephone = "Enter a telephone number or an email address so we can reply.";
  if (data.telephone && data.telephone.replace(/\D/g, "").length < 9) errors.telephone = "Enter the full telephone number.";
  if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) errors.email = "Enter a full email address, such as name@example.com.";
  if (data.quantity && !(Number(data.quantity) >= 1)) errors.quantity = "Enter a quantity of 1 or more.";
  if (!data.product && !data.details) errors.product = "Choose a product, or describe what you need under Details.";
  return errors;
}

const compose = (data: Record<string, string>) =>
  Object.entries(labels)
    .filter(([key]) => data[key])
    .map(([key, label]) => `${label}: ${data[key]}`)
    .join("\n");

/** Chooses the product when the visitor arrives from a product page. */
function ProductFromUrl({ onProduct }: { onProduct: (slug: string) => void }) {
  const slug = useSearchParams().get("product");
  useEffect(() => {
    if (slug) onProduct(slug);
  }, [slug, onProduct]);
  return null;
}

const input =
  "w-full rounded-field border border-line bg-white px-4 py-3 aria-invalid:border-2 aria-invalid:border-[#b42318]";

export function QuoteForm({ business, endpoint, email, whatsapp, customerTypes, products, services }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [product, setProduct] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>(null);
  const [fromSlug] = useState(
    () => (slug: string) => setProduct(products.find((p) => p.slug === slug)?.name ?? ""),
  );

  const main: Channel | null = endpoint ? "endpoint" : email ? "email" : whatsapp ? "whatsapp" : null;

  async function send(channel: Channel) {
    const element = form.current;
    if (!element) return;
    const body = new FormData(element);
    const data = Object.fromEntries([...body].map(([key, value]) => [key, String(value).trim()]));
    const found = validate(data);
    setErrors(found);
    const firstError = Object.keys(labels).find((key) => found[key]);
    if (firstError) {
      setStatus({ kind: "error", text: "Some details need fixing before this can be sent." });
      (element.elements.namedItem(firstError) as HTMLElement | null)?.focus();
      return;
    }

    if (channel === "whatsapp") {
      const link = whatsappLink(whatsapp, `Hello ${business}, I would like a quotation.\n\n${compose(data)}`);
      window.open(link, "_blank", "noopener");
      setStatus({ kind: "success", text: "Your request is ready in WhatsApp. Press send there to finish.", link });
      return;
    }
    if (channel === "email") {
      const subject = encodeURIComponent(`Quotation request${data.product ? `: ${data.product}` : ""}`);
      const link = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(compose(data))}`;
      window.location.href = link;
      setStatus({ kind: "success", text: "Your request is ready in your email app. Press send there to finish.", link });
      return;
    }
    setStatus({ kind: "sending", text: "Sending your request." });
    try {
      const response = await fetch(endpoint, { method: "POST", body, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error();
      element.reset();
      setProduct("");
      setStatus({ kind: "success", text: "Request sent. We will reply using the details you gave." });
    } catch {
      setStatus({
        kind: "error",
        text: whatsapp
          ? "Your request was not sent. Try again, or send it on WhatsApp instead."
          : "Your request was not sent. Check your connection and try again.",
      });
    }
  }

  const field = (name: string, control: (props: object) => React.ReactNode, options?: { hint?: string; wide?: boolean }) => {
    const error = errors[name];
    const described = [options?.hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
    return (
      <div className={options?.wide ? "sm:col-span-2" : ""}>
        <label htmlFor={name} className="mb-1.5 block font-medium">
          {labels[name]}
          {options?.hint && (
            <span id={`${name}-hint`} className="ml-2 font-normal text-muted">
              {options.hint}
            </span>
          )}
        </label>
        {control({
          id: name,
          name,
          className: input,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": described || undefined,
        })}
        {error && (
          <p id={`${name}-error`} className="mt-1.5 text-[0.95rem] font-medium text-[#b42318]">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (main) void send(main);
      }}
    >
      <Suspense>
        <ProductFromUrl onProduct={fromSlug} />
      </Suspense>
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {field("contact", (p) => <input {...p} autoComplete="name" />)}
        {field("business", (p) => <input {...p} autoComplete="organization" />, { hint: "Optional" })}
        {field("telephone", (p) => <input {...p} type="tel" autoComplete="tel" />)}
        {field("email", (p) => <input {...p} type="email" autoComplete="email" />, { hint: "Optional" })}
        {customerTypes.length > 0 &&
          field(
            "customerType",
            (p) => (
              <select {...p} defaultValue="">
                <option value="">Choose one</option>
                {customerTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            ),
            { hint: "Optional" },
          )}
        {field("quantity", (p) => <input {...p} type="number" min={1} inputMode="numeric" />, { hint: "Optional" })}
        {field(
          "product",
          (p) => (
            <select {...p} value={product} onChange={(e) => setProduct(e.target.value)}>
              <option value="">Choose one</option>
              <optgroup label="Products">
                {products.map((x) => (
                  <option key={x.slug}>{x.name}</option>
                ))}
              </optgroup>
              {services.length > 0 && (
                <optgroup label="Services">
                  {services.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </optgroup>
              )}
              <option>Something else</option>
            </select>
          ),
          { wide: true },
        )}
        {field("details", (p) => <textarea {...p} rows={5} />, {
          hint: "Model, specifications, budget or fault",
          wide: true,
        })}
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        {main && (
          <button
            type="submit"
            disabled={status?.kind === "sending"}
            className={buttonClass(main === "whatsapp" ? "whatsapp" : "primary", "disabled:opacity-60")}
          >
            {main === "whatsapp" && <WhatsappIcon />}
            {main === "endpoint" ? "Send request" : main === "email" ? "Send by email" : "Send on WhatsApp"}
          </button>
        )}
        {whatsapp && main !== "whatsapp" && (
          <button type="button" onClick={() => void send("whatsapp")} className={buttonClass("whatsapp")}>
            <WhatsappIcon /> Send on WhatsApp
          </button>
        )}
      </div>
      <div role="status" className="mt-4">
        {status && (
          <p className={`font-medium ${status.kind === "error" ? "text-[#b42318]" : ""}`}>
            {status.text}{" "}
            {status.link && (
              <a href={status.link} target="_blank" rel="noopener noreferrer" className="text-blue underline underline-offset-4">
                Nothing opened? Try again.
              </a>
            )}
          </p>
        )}
      </div>
    </form>
  );
}
