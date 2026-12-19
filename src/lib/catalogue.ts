import { Prisma } from "@prisma/client";
import { db } from "./db";
import { SLUG_TO_CATEGORY } from "./format";

const include = {
  images: { orderBy: { position: "asc" as const } },
  variants: { orderBy: { size: "asc" as const } },
} satisfies Prisma.ProductInclude;

export type CatalogueProduct = Prisma.ProductGetPayload<{ include: typeof include }>;

export type Filters = {
  category?: string; // url slug or enum
  q?: string;
  min?: number;
  max?: number;
  size?: number;
  inStock?: boolean;
  isNew?: boolean;
  sort?: "newest" | "price-asc" | "price-desc";
};

export async function getProducts(f: Filters = {}, take = 60): Promise<CatalogueProduct[]> {
  const where: Prisma.ProductWhereInput = { published: true };
  const cat = f.category ? (SLUG_TO_CATEGORY[f.category.toLowerCase()] ?? f.category.toUpperCase()) : undefined;
  if (cat && ["SNEAKERS", "SANDALS", "SLIDES", "FORMAL", "CASUAL"].includes(cat)) where.category = cat;
  if (f.q) where.OR = [{ name: { contains: f.q } }, { description: { contains: f.q } }];
  if (f.min !== undefined || f.max !== undefined) where.price = { gte: f.min, lte: f.max };
  if (f.isNew) where.isNew = true;
  if (f.size) where.variants = { some: { size: f.size, stock: { gt: 0 } } };
  else if (f.inStock) where.variants = { some: { stock: { gt: 0 } } };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    f.sort === "price-asc" ? { price: "asc" } : f.sort === "price-desc" ? { price: "desc" } : { createdAt: "desc" };

  return db.product.findMany({ where, include, orderBy, take });
}

export const getProduct = (slug: string) =>
  db.product.findFirst({ where: { slug, published: true }, include });

export async function getHomeData() {
  const [featured, fresh, popular, categoryCounts] = await Promise.all([
    db.product.findMany({ where: { published: true, featured: true }, include, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { published: true, isNew: true }, include, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { published: true, popular: true }, include, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.groupBy({ by: ["category"], where: { published: true }, _count: true }),
  ]);
  return { featured, fresh, popular, categoryCounts };
}

export const inStock = (p: CatalogueProduct) => p.variants.some((v) => v.stock > 0);
