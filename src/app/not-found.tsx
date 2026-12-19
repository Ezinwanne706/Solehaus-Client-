import Link from "next/link";
export default function NotFound() {
  return <div className="container-x py-32 text-center"><h1 className="display text-7xl">Not found</h1><p className="mt-4 text-mute">That page does not exist.</p><Link href="/shop" className="btn-primary mt-8">Back to the shop</Link></div>;
}
