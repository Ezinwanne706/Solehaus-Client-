import Catalogue from "../shop/Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Sneakers" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="Footwear" title="Sneakers" category="sneakers" searchParams={searchParams} />;
}
