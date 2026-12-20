import { Button, WhatsappButton } from "./button";
import { Pixels } from "./pixels";

export function CtaBand(props: { heading: string; text: string; quoteLabel: string; quoteHref?: string; whatsapp: string }) {
  if (!props.heading) return null;
  return (
    <section className="shell py-14 sm:py-20">
      <div className="relative overflow-hidden rounded-tile bg-navy px-6 py-10 text-white sm:px-12 sm:py-14">
        <Pixels
          className="absolute -right-2 top-6 hidden w-44 md:block"
          colors={{ a: "#ff8a00", b: "#ffffff", c: "#0b5bd3" }}
        />
        <h2 className="h-section max-w-xl">{props.heading}</h2>
        <p className="mt-3 max-w-xl text-white/85">{props.text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href={props.quoteHref ?? "/quote"}>{props.quoteLabel}</Button>
          <WhatsappButton href={props.whatsapp} variant="ghost">
            Chat on WhatsApp
          </WhatsappButton>
        </div>
      </div>
    </section>
  );
}
