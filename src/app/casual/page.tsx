import Catalogue from "../shop/Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Casual Footwear" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="Footwear" title="Casual Footwear" category="casual" searchParams={searchParams} />;
}
