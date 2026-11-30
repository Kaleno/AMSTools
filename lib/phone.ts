/**
 * WhatsApp click-to-chat URL for an Indonesian number.
 * Returns null when the value is empty, too short, or not a usable number.
 * No prefilled message: the link is only `https://wa.me/<digits>`.
 */
export function waHref(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  let national: string;
  if (digits.startsWith("62")) {
    national = digits.slice(2);
  } else if (digits.startsWith("0")) {
    national = digits.slice(1);
  } else if (digits.startsWith("8")) {
    national = digits;
  } else {
    return null;
  }

  // Drop a trunk 0 left in front of the subscriber ("+62 0812…", "00812…").
  national = national.replace(/^0+/, "");
  if (!national) return null;

  const normalized = `62${national}`;
  // E.164 max is 15 digits; shorter than 9 cannot be a real Indonesian number.
  if (normalized.length < 9 || normalized.length > 15) return null;
  return `https://wa.me/${normalized}`;
}
