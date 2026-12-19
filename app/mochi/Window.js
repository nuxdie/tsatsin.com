"use client";

import { useEffect, useRef, useState } from "react";
import { useRecording } from "./Recording";

const VIEWS = [
  { id: 11, tab: "The Marktplaats reply" },
  { id: 17, tab: "The morning note" },
  { id: 12, tab: "The bike repair" },
];

export default function Window() {
  const { run, startOver } = useRecording();
  return <Desktop key={run} startOver={startOver} />;
}

function Desktop({ startOver }) {
  const frame = useRef(null);
  const [view, setView] = useState(11);

  useEffect(() => {
    const heard = (event) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      const message = event.data?.mochiDemo;
      if (message?.screen) setView(Number(message.conv));
    };
    window.addEventListener("message", heard);
    return () => window.removeEventListener("message", heard);
  }, []);

  return (
    <figure id="desktop" className="scroll-mt-6">
      <div className="flex flex-wrap gap-2">
        {VIEWS.map(({ id, tab }) => (
          <button
            key={id}
            type="button"
            onClick={() => frame.current.contentWindow.postMessage({ mochiDemo: { open: id } }, location.origin)}
            aria-pressed={id === view}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold ${id === view ? "bg-ink text-white" : "bg-white hover:bg-sky/40"}`}
          >
            {tab}
          </button>
        ))}
        <button type="button" onClick={startOver} className="rounded-full border-2 border-ink/25 px-3.5 py-1.5 text-sm font-semibold text-slate hover:border-ink hover:text-ink">
          ↺ Start over on both
        </button>
      </div>
      <div className="mt-4 overflow-hidden rounded-[14px] border-2 border-ink shadow-[8px_8px_0_#14202B]">
        <iframe
          ref={frame}
          src="/mochi-app/?view=desktop"
          title="Interactive Mochi desktop window on the same recording as the phone"
          className="block h-[clamp(30rem,75svh,45rem)] w-full border-0"
        />
      </div>
      <figcaption className="mt-4 text-sm leading-6 text-slate">
        Try my desktop window here in the browser. Pick a bike repair slot, then{" "}
        <a className="font-semibold underline underline-offset-2" href="#phone">check the phone</a>.
        They share one recording. Nothing you type leaves this page, and no booking or message goes out.
      </figcaption>
    </figure>
  );
}
