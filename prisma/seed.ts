/**
 * Seeds ONLY the four supplied footwear photos, the bank settings and PLACEHOLDER delivery fees.
 * Sizes and stock below are placeholders: set real values from the admin dashboard before going live.
 */
import { PrismaClient } from "@prisma/client";
import { config } from "../src/lib/config";
import { getSecrets } from "../src/lib/secrets";

const db = new PrismaClient();
const SIZES = [40, 41, 42, 43, 44, 45];

const products = [
  { slug: "adidas-fear-of-god-sand", name: "Adidas ( Fear of God )", category: "SNEAKERS", price: 35000, image: "/products/adidas-fog-sand.jpg" },
  { slug: "nike-airforce-1", name: "Nike Airforce 1", category: "SNEAKERS", price: 40000, image: "/products/nike-air-force-1.jpg" },
  { slug: "adidas-fear-of-god-cream", name: "Adidas (Fear of God)", category: "SNEAKERS", price: 35000, image: "/products/adidas-fog-cream.jpg" },
  { slug: "mens-loafers", name: "Men's Loafers", category: "CASUAL", price: 40000, image: "/products/mens-loafers.jpg" },
];

async function main() {
  for (const p of products) {
    await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: p.price,
        description: "Selected by SOLEHAUS and checked by hand before it is set aside for you.",
        isNew: true,
        featured: true,
        popular: true,
        images: { create: [{ url: p.image, alt: p.name, position: 0 }] },
        variants: { create: SIZES.map((size) => ({ size, stock: 3 })) }, // PLACEHOLDER STOCK
      },
    });
  }

  const settings: Record<string, string> = {
    bank_name: config.bank.bankName,
    bank_account_name: config.bank.accountName,
    bank_account_number: config.bank.accountNumber,
    default_delivery_fee: String(config.defaultDeliveryFee), // PLACEHOLDER
  };
  for (const [key, value] of Object.entries(settings)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  if ((await db.deliveryZone.count()) === 0) {
    // PLACEHOLDER fees: replace through the admin dashboard.
    await db.deliveryZone.createMany({
      data: [
        { state: "Lagos", fee: 3500 },
        { state: "Lagos", city: "Ikeja", fee: 3000 },
        { state: "Ogun", fee: 4500 },
        { state: "FCT", fee: 5500 },
      ],
    });
  }
  console.log("Seed complete.");
  console.log("Admin API key (send as x-admin-key header from your admin dashboard):\n  " + getSecrets().adminKey);
}

main().finally(() => db.$disconnect());
