import { buttonClass, type Variant } from "@/components/ui/button";

export const inputClass =
  "w-full rounded-field border border-[#8d99b3] bg-white px-3.5 py-2.5 aria-invalid:border-2 aria-invalid:border-[#b42318]";
export const iconButtonClass =
  "grid size-10 shrink-0 place-items-center rounded-full hover:bg-line disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

export function Action({
  variant = "outline",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" {...props} className={buttonClass(variant, `disabled:cursor-default disabled:opacity-50 ${className}`)} />;
}

export function Notice({ kind, children }: { kind: "good" | "bad"; children: React.ReactNode }) {
  return (
    <div
      role={kind === "bad" ? "alert" : "status"}
      className={`rounded-field border-l-4 px-4 py-3 font-medium ${kind === "bad" ? "border-[#b42318] bg-[#fdf0ee]" : "border-whatsapp bg-[#ecf7f0]"}`}
    >
      {children}
    </div>
  );
}

export const errorText = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Try again.");
