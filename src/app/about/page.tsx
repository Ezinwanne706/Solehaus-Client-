import Link from "next/link";
export const metadata = { title: "About Us" };

export default function About() {
  return (
    <div className="container-x py-16 lg:py-24">
      <p className="eyebrow">About us</p>
      <h1 className="mt-4 max-w-4xl font-serif text-5xl italic leading-tight sm:text-6xl">A good pair of shoes is the quietest thing you will ever say about yourself.</h1>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <div className="space-y-5 leading-relaxed text-mute">
          <p>SOLEHAUS is an online-only house of footwear. We have no shop to walk into and no opening hours to work around — the store is always open online, 24 hours a day, 7 days a week.</p>
          <p>We keep the collection small and the prices honest. When you order, your pair is set aside for you, your transfer is checked personally, and your order is tracked from our shelf to your door.</p>
        </div>
        <div className="space-y-6">
          <div className="border border-line bg-white p-8"><h2 className="font-display text-2xl uppercase">How ordering works</h2><ol className="mt-4 list-decimal space-y-2 pl-5 text-mute"><li>Choose your pair and size, and check out as a guest.</li><li>Pay by bank transfer using the exact amount shown.</li><li>Upload your receipt. We verify it against our account.</li><li>Follow every step live, or track later with your reference and phone number.</li></ol></div>
          <div className="border border-line bg-white p-8"><h2 className="font-display text-2xl uppercase">Delivery quoted honestly</h2><p className="mt-3 text-mute">Delivery is charged by state, city and area and shown in your total before you place the order. Every order is delivered — there is no store collection.</p></div>
        </div>
      </div>
      <Link href="/shop" className="btn-primary mt-12">Shop the collection</Link>
    </div>
  );
}
