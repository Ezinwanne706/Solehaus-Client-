"use client";
import { useState } from "react";

export default function Gallery({ images }: { images: { url: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-[4/5] bg-[#ece8e0]" />;
  return (
    <div>
      <div className="aspect-[4/5] overflow-hidden bg-[#ece8e0]"><img src={images[i].url} alt={images[i].alt} className="h-full w-full object-cover" /></div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((im, n) => (
            <button key={im.url} onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-current={n === i} className={`aspect-square overflow-hidden border ${n === i ? "border-ink" : "border-line"}`}><img src={im.url} alt="" className="h-full w-full object-cover" /></button>
          ))}
        </div>
      )}
    </div>
  );
}
