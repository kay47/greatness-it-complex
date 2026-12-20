/** Digits only, in international format. A local Ghana number (0XXXXXXXXX) is converted. */
export function normaliseNumber(number: string): string {
  const digits = String(number).replace(/\D/g, "");
  return digits.length === 10 && digits.startsWith("0") ? "233" + digits.slice(1) : digits;
}

/** Returns "" when no number is set, so callers can hide their button. */
export function whatsappLink(number: string, message: string): string {
  const to = normaliseNumber(number);
  return to ? "https://wa.me/" + to + "?text=" + encodeURIComponent(message) : "";
}

export const messages = {
  general: (business: string) => `Hello ${business}, I have a question.`,
  product: (business: string, product: string, url: string) =>
    `Hello ${business}, I am interested in ${product}. Please send me more information and a quotation.\n${url}`,
  category: (business: string, category: string) =>
    `Hello ${business}, I am looking for something in ${category}. What do you have available?`,
  bulk: (business: string) => `Hello ${business}, I would like a wholesale price.\n\nItems and quantities: `,
  service: (business: string, service: string) =>
    `Hello ${business}, I need help with ${service}.\n\nDevice model: \nWhat is happening: `,
  review: (business: string, customer: string) =>
    `Hello ${customer}, thank you for buying from ${business}. How is everything working? If you have a minute, please reply with a short review and a rating from 1 to 5 stars. May we show your reply and your first name on our website?`,
  quote: (business: string) => `Hello ${business}, I would like a quotation.\n\nProduct: \nQuantity: `,
};
