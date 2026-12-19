import Catalogue from "../shop/Catalogue";
export const dynamic = "force-dynamic";
export const metadata = { title: "New Arrivals" };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <Catalogue eyebrow="New arrivals" title="Just landed" blurb="The latest pairs to enter the store, in the sizes we have on hand today." onlyNew searchParams={searchParams} />;
}
