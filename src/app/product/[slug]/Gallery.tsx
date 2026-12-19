"use client";

import { useState } from "react";

export default function Gallery({
  images,
}: {
  images: { url: string; alt: string }[];
}) {
  const [i, setI] = useState(0);

  if (!images.length) {
    return <div className="aspect-[4/5] w-full bg-[#ece8e0]" />;
  }

  return (
    <div className="w-full min-w-0">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ece8e0]">
        <img
          src={images[i].url}
          alt={images[i].alt}
          fetchPriority="high"
          className="h-full w-full object-cover"
        />

        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 bg-ink/75 px-3 py-2 text-[10px] tracking-widest text-white">
            {i + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((im, n) => (
            <button
              key={im.url}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show photo ${n + 1}`}
              aria-current={n === i}
              className={`aspect-square min-w-0 overflow-hidden border-2 transition-colors ${
                n === i ? "border-ink" : "border-line"
              }`}
            >
              <img
                src={im.url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// "use client";
// import { useState } from "react";

// export default function Gallery({ images }: { images: { url: string; alt: string }[] }) {
//   const [i, setI] = useState(0);
//   if (!images.length) return <div className="aspect-[4/5] bg-[#ece8e0]" />;
//   return (
//     <div>
//       <div className="aspect-[4/5] overflow-hidden bg-[#ece8e0]"><img src={images[i].url} alt={images[i].alt} className="h-full w-full object-cover" /></div>
//       {images.length > 1 && (
//         <div className="mt-3 grid grid-cols-5 gap-3">
//           {images.map((im, n) => (
//             <button key={im.url} onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-current={n === i} className={`aspect-square overflow-hidden border ${n === i ? "border-ink" : "border-line"}`}><img src={im.url} alt="" className="h-full w-full object-cover" /></button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
