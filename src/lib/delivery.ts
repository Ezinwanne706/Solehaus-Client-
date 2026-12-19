import { db } from "./db";
import { getDefaultDeliveryFee } from "./settings";

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

/**
 * Most specific configured zone wins: state+city+area > state+city > state.
 * Falls back to the configured default fee when the state has no zone.
 */
export async function quoteDelivery(input: { state: string; city?: string; area?: string }): Promise<number> {
  const zones = await db.deliveryZone.findMany({ where: { state: input.state } });
  const city = norm(input.city);
  const area = norm(input.area);
  const exact = zones.find((z) => norm(z.city) === city && z.city && norm(z.area) === area && z.area);
  if (exact) return exact.fee;
  const byCity = zones.find((z) => z.city && norm(z.city) === city && !z.area);
  if (byCity) return byCity.fee;
  const byState = zones.find((z) => !z.city && !z.area);
  if (byState) return byState.fee;
  return getDefaultDeliveryFee();
}
