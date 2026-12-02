const studioWhatsAppNumber = "254716919055";

export function getWhatsAppHref(message: string, studioNumber = studioWhatsAppNumber) {
  const number = studioNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
