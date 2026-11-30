export function telHref(raw: string) {
  const cleaned = raw.trim().replace(/[^\d+]/g, "");
  if (!cleaned || !/\d/.test(cleaned)) return null;
  return `tel:${cleaned}`;
}

export function waHref(raw: string | null | undefined) {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  if (digits.length < 10 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}
