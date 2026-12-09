export function normalizePhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("234")) {
    digits = digits.slice(3);
  }
  digits = digits.replace(/^0/, "");
  return digits ? `+234${digits}` : "";
}
