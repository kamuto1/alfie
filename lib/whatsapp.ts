const studioWhatsAppNumber = "254716919055";

export function getWhatsAppHref(message: string) {
  return `https://wa.me/${studioWhatsAppNumber}?text=${encodeURIComponent(message)}`;
}
