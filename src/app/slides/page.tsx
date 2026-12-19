import Catalogue from "../shop/Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Slides" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="Footwear" title="Slides" category="slides" searchParams={searchParams} />;
}
