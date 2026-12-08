"use client";

import { useState } from "react";

const VIEWS = [
  { id: "s501", tab: "A message waits for my tap", alt: "The Mochi desktop window: the list of conversations on the left with two that need me, and on the right a Marktplaats reply with Send it and Deny buttons" },
  { id: "s507", tab: "The morning note", alt: "The Mochi desktop window showing the morning note: two stops as a column of hours with a live tram diversion, the weather, and a link to read" },
  { id: "s502", tab: "A real decision", alt: "The Mochi desktop window showing a question about a bike repair with three buttons: two slots and Not now" },
];

export default function Window() {
  const [view, setView] = useState(0);
  return (
    <figure>
      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(i)}
            aria-pressed={i === view}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold ${i === view ? "bg-ink text-white" : "bg-white hover:bg-sky/40"}`}
          >
            {v.tab}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-[14px] border-2 border-ink shadow-[8px_8px_0_#14202B]">
        <img src={`/mochi-media/window-${VIEWS[view].id}.webp`} alt={VIEWS[view].alt} width="1740" height="1284" className="block w-full" loading="lazy" />
      </div>
      <figcaption className="mt-4 text-sm leading-6 text-slate">
        Screenshots of the window on my desktop (GTK, one Python file), drawing the same recording as the phone above.
        Left: what needs me, what it&apos;s working on, what&apos;s new, and the line that says what it will come back to on its own.
      </figcaption>
    </figure>
  );
}
