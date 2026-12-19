import Catalogue from "./Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Shop All" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="The collection" title="Shop all" searchParams={searchParams} />;
}
