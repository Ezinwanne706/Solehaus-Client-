import Catalogue from "../shop/Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Formal Footwear" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="Footwear" title="Formal Footwear" category="formal" searchParams={searchParams} />;
}
