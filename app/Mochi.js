"use client";

import { useState } from "react";

import Pig from "./Pig";

const LINES = [
  "oink. he's open to work.",
  "I live on his desktop. He built me.",
  "He trusts his own test over a benchmark.",
  "Ask him about the talking robot vacuums.",
  "I ask him before I message anyone. Good policy.",
];

export default function Mochi() {
  const [hops, setHops] = useState(0);
  const said = hops > 0 ? LINES[(hops - 1) % LINES.length] : null;

  return (
    <div className="pointer-events-none absolute -top-[78px] left-8 z-10 flex items-end gap-3 sm:left-12">
      <button
        type="button"
        onClick={() => setHops((n) => n + 1)}
        aria-label="Poke Mochi the pig"
        className="pointer-events-auto relative block cursor-pointer rounded-md bg-transparent p-0"
      >
        <Pig cheer={hops} size={86} />
      </button>
      {said ? (
        <p
          key={hops}
          role="status"
          className="bubble-in mb-6 max-w-[15rem] rounded-2xl rounded-bl-sm border-2 border-ink bg-white px-3 py-2 font-display text-sm font-semibold leading-snug text-ink shadow-[3px_3px_0_#14202B]"
        >
          {said}
        </p>
      ) : null}
    </div>
  );
}
