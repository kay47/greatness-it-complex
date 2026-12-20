export const formatPrice = (price: number) =>
  "GH₵" +
  price.toLocaleString("en-GB", { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** "GH₵2,249 - GH₵3,299", one price, or a note when none has been entered. */
export const formatRange = (range: { from: number; to: number } | null) =>
  !range
    ? "Price on request"
    : range.from === range.to
      ? formatPrice(range.from)
      : `${formatPrice(range.from)} - ${formatPrice(range.to)}`;

export const formatDate = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** 0547308636 becomes 054 730 8636 */
export const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

export const isExternal = (href: string) => /^https?:\/\//.test(href);
