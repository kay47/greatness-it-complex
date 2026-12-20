import { Button, WhatsappButton } from "./button";
import { Pixels } from "./pixels";

export function CtaBand(props: { heading: string; text: string; quoteLabel: string; quoteHref?: string; whatsapp: string }) {
  if (!props.heading) return null;
  return (
    <section className="shell py-9 sm:py-12">
      <div data-reveal="" className="relative overflow-hidden rounded-tile bg-navy px-6 py-8 text-white sm:px-10 sm:py-9">
        <Pixels
          className="absolute -right-2 top-6 hidden w-32 md:block"
          colors={{ a: "#ff8a00", b: "#ffffff", c: "#0b5bd3" }}
        />
        <h2 className="h-section max-w-xl">{props.heading}</h2>
        <p className="mt-2 max-w-xl text-white/85">{props.text}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button href={props.quoteHref ?? "/quote"}>{props.quoteLabel}</Button>
          <WhatsappButton href={props.whatsapp} variant="ghost">
            Chat on WhatsApp
          </WhatsappButton>
        </div>
      </div>
    </section>
  );
}
