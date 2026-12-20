import Link from "next/link";
import { isExternal } from "@/lib/format";
import { WhatsappIcon } from "./icons";

const variants = {
  primary: "bg-orange text-ink hover:bg-[#ffa133]",
  navy: "bg-navy text-white hover:bg-blue",
  outline: "border border-ink/25 text-ink hover:border-ink",
  light: "bg-white text-ink hover:bg-orange",
  ghost: "border border-white/40 text-white hover:border-white hover:bg-white/10",
  whatsapp: "bg-whatsapp text-white hover:bg-[#0b6437]",
};
export type Variant = keyof typeof variants;

export const buttonClass = (variant: Variant = "primary", className = "") =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-center font-semibold leading-tight transition-colors ${variants[variant]} ${className}`;

export function Button(props: { href: string; variant?: Variant; className?: string; children: React.ReactNode }) {
  const { href, variant, className, children } = props;
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}

/** Renders nothing when no WhatsApp number is set in the CMS. */
export function WhatsappButton(props: { href: string; variant?: Variant; className?: string; children: React.ReactNode }) {
  if (!props.href) return null;
  return (
    <Button href={props.href} variant={props.variant ?? "whatsapp"} className={props.className}>
      <WhatsappIcon className="size-5 shrink-0" />
      {props.children}
    </Button>
  );
}
