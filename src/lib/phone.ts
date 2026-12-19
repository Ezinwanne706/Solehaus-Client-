/** Normalise Nigerian phone numbers so 0705..., +234705... and 234705... all match. */
export function normalisePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits.slice(-10);
}
