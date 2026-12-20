"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { CartLink } from "@/components/cart/cart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsappIcon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import type { Category, Link as NavLink } from "@/lib/types";

type Props = {
  businessName: string;
  logoMark: string;
  menu: NavLink[];
  quoteLabel: string;
  whatsapp: string;
  categories: Pick<Category, "name" | "slug" | "image" | "shortDescription">[];
};

const iconButton = "grid size-11 place-items-center rounded-full hover:bg-tile";

export function Header({ businessName, logoMark, menu, quoteLabel, whatsapp, categories }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [megaOpen, setMegaOpen] = useState(false);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const closeMenu = () => menuDialog.current?.close();

  // The first word of the name is set large, the rest below it, as in the logo.
  const [first, ...rest] = businessName.split(" ");

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    searchDialog.current?.close();
    router.push(query ? `/products?q=${encodeURIComponent(query)}` : "/products");
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-white"
      onMouseLeave={() => setMegaOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setMegaOpen(false)}
    >
      <div className="shell flex h-[60px] items-center gap-1.5 sm:gap-2.5">
        <Link href="/" aria-label={`${businessName}, home`} className="mr-auto flex items-center gap-2 nav:mr-6">
          {logoMark && (
            <Image src={logoMark} alt="" width={425} height={330} loading="eager" className="h-9 w-auto sm:h-10" />
          )}
          <span className="font-display leading-none text-navy">
            <span className="block text-base font-extrabold uppercase tracking-tight sm:text-lg">{first}</span>
            <span className="mt-0.5 block text-[0.7rem] font-bold uppercase sm:text-xs">{rest.join(" ")}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="mr-auto hidden nav:block">
          <ul className="flex items-center">
            {menu.map((item) => {
              const hasMega = item.href === "/products" && categories.length > 0;
              return (
                <li
                  key={item.href}
                  className="flex items-center"
                  onMouseEnter={() => setMegaOpen(hasMega)}
                >
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    onClick={() => setMegaOpen(false)}
                    className={`rounded-full py-2.5 pl-3 text-sm font-medium hover:text-blue aria-[current=page]:font-bold aria-[current=page]:text-navy ${hasMega ? "pr-1" : "pr-3"}`}
                  >
                    {item.label}
                  </Link>
                  {hasMega && (
                    <button
                      type="button"
                      aria-label="Show product categories"
                      aria-expanded={megaOpen}
                      aria-controls="product-menu"
                      onClick={() => setMegaOpen((open) => !open)}
                      className="mr-1 grid size-7 place-items-center rounded-full hover:bg-tile"
                    >
                      <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <button type="button" aria-label="Search products" className={iconButton} onClick={() => searchDialog.current?.showModal()}>
          <Search aria-hidden="true" className="size-5" />
        </button>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp"
            className={`${iconButton} hidden text-whatsapp sm:grid`}
          >
            <WhatsappIcon className="size-[22px]" />
          </a>
        )}
        <CartLink className={iconButton} />
        <div className="hidden sm:block">
          <Link href="/quote" className={buttonClass("primary", "whitespace-nowrap px-4 text-sm")}>
            {quoteLabel}
          </Link>
        </div>
        <button type="button" aria-label="Open menu" className={`${iconButton} nav:hidden`} onClick={() => menuDialog.current?.showModal()}>
          <Menu aria-hidden="true" className="size-6" />
        </button>
      </div>

      <div
        id="product-menu"
        hidden={!megaOpen}
        className="absolute inset-x-0 top-full border-y border-line bg-white shadow-xl shadow-navy-deep/10"
      >
        <ul className="shell grid grid-cols-3 gap-4 py-5">
          {categories.slice(0, 6).map((c) => (
            <li key={c.slug}>
              <Link
                href={`/categories/${c.slug}`}
                onClick={() => setMegaOpen(false)}
                className="group flex items-center gap-4 rounded-tile p-2 hover:bg-tile"
              >
                <span className="relative block h-16 w-24 shrink-0 overflow-hidden rounded-field bg-tile">
                  <Picture src={c.image} alt="" sizes="128px" />
                </span>
                <span>
                  <span className="block font-display font-bold group-hover:text-blue">{c.name}</span>
                  <span className="block text-sm text-muted">{c.shortDescription}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={menuDialog}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(100%,400px)] max-w-none bg-white"
      >
        <div className="flex min-h-full flex-col px-5 pb-8">
          <div className="flex h-[60px] items-center justify-between">
            <span className="font-display text-lg font-bold">Menu</span>
            <button type="button" aria-label="Close menu" className={iconButton} onClick={closeMenu}>
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>
          <nav aria-label="Mobile">
            <ul>
              {menu.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className="block py-2.5 font-display text-lg font-semibold aria-[current=page]:text-blue"
                  >
                    {item.label}
                  </Link>
                  {item.href === "/categories" && (
                    <ul className="pb-3">
                      {categories.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/categories/${c.slug}`} onClick={closeMenu} className="block py-2.5 pl-4 text-muted">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 grid gap-3">
            <Link href="/quote" onClick={closeMenu} className={buttonClass("primary")}>
              {quoteLabel}
            </Link>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp")}>
                <WhatsappIcon /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </dialog>

      <dialog
        ref={searchDialog}
        aria-label="Search products"
        onClick={(e) => e.target === e.currentTarget && searchDialog.current?.close()}
        className="m-0 w-full max-w-none bg-white"
      >
        <form role="search" onSubmit={search} className="shell flex items-center gap-2 py-5">
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            autoFocus
            placeholder="Laptop, iPhone, AirPods"
            className="h-12 min-w-0 flex-1 rounded-full border border-line px-5 placeholder:text-muted"
          />
          <button type="submit" className={buttonClass("navy", "px-5")}>
            Search
          </button>
          <button type="button" aria-label="Close search" className={`${iconButton} shrink-0`} onClick={() => searchDialog.current?.close()}>
            <X aria-hidden="true" className="size-6" />
          </button>
        </form>
      </dialog>
    </header>
  );
}
