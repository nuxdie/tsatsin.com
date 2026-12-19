"use client";

import { useEffect, useRef, useState } from "react";
import { useRecording } from "./Recording";

// The phone on the page runs the app's web UI from public/mochi-app
// against a recording instead of the brain. This component is only the case around it and a few recorded asks.
const ASKS = [
  { label: "whats in my emails inbox?", send: { ask: "whats in my emails inbox? why is it not being worked on?" } },
  { label: "why not wed 1300?", send: { ask: "why not wed 1300?", conv: 12 }, hint: "in the bike GPS conversation" },
  { label: "why is tuya broken again? fix", send: { ask: "why is tuya - homeassistant integration broken again? fix" } },
];

export default function Phone() {
  const { run, startOver } = useRecording();
  return <PhoneDemo key={run} startOver={startOver} />;
}

function PhoneDemo({ startOver }) {
  const frame = useRef(null);
  const [waits, setWaits] = useState(null);
  const [minutes, setMinutes] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const heard = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data && e.data.mochiDemo;
      if (!d) return;
      if ("asks" in d) setWaits(d.asks);
      if (d.screen === "chat" || d.did) setTouched(true);
    };
    window.addEventListener("message", heard);
    const tick = setInterval(() => setMinutes((m) => m + 1), 60000);
    return () => {
      window.removeEventListener("message", heard);
      clearInterval(tick);
    };
  }, []);

  const say = (m) => {
    setTouched(true);
    frame.current && frame.current.contentWindow && frame.current.contentWindow.postMessage({ mochiDemo: m }, location.origin);
  };
  const clock = `16:${String(20 + (minutes % 40)).padStart(2, "0")}`;

  return (
    <div className="mx-auto w-full max-w-[23.5rem]">
      <div className="relative mx-auto w-[min(21.5rem,100%)]">
        {!touched ? (
          <p className="bubble-in absolute -left-3 top-[13.2rem] z-10 hidden -translate-x-full rounded-2xl rounded-br-sm border-2 border-ink bg-white px-3 py-2 font-display text-sm font-bold leading-snug shadow-[3px_3px_0_#14202B] lg:block">
            Tap Send it <span aria-hidden="true">→</span>
          </p>
        ) : null}
        <div className="rounded-[2.9rem] border-2 border-ink bg-ink p-[0.6rem] shadow-[10px_10px_0_#F29BB0]">
          <div className="overflow-hidden rounded-[2.35rem] bg-[#fdfbff]">
            <div className="flex items-center justify-between px-6 pb-1 pt-2.5 text-[0.8rem] font-semibold text-[#1b1b1f]" aria-hidden="true">
              <span>{clock}</span>
              <span className="h-[1.05rem] w-[1.05rem] rounded-full bg-ink" />
              <span className="flex items-center gap-1.5">
                <svg width="16" height="12" viewBox="0 0 16 12"><path d="M1 11h2V8H1zm4 0h2V6H5zm4 0h2V3H9zm4 0h2V0h-2z" fill="currentColor" /></svg>
                <svg width="22" height="12" viewBox="0 0 22 12"><rect x=".5" y=".5" width="18" height="11" rx="3" fill="none" stroke="currentColor" /><rect x="2" y="2" width="12" height="8" rx="1.5" fill="currentColor" /><rect x="20" y="4" width="2" height="4" rx="1" fill="currentColor" /></svg>
              </span>
            </div>
            <iframe
              ref={frame}
              src="/mochi-app/?view=phone"
              title="The Mochi phone app, running on a recording from early December 2026"
              className="block h-[35.5rem] w-full border-0"
            />
            <div className="flex justify-center pb-2 pt-1.5" aria-hidden="true">
              <span className="h-1 w-28 rounded-full bg-ink/70" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 text-sm">
        <p className="font-display font-bold">
          {waits === null ? "Loading the recording…" : waits > 0 ? `${waits} thing${waits > 1 ? "s" : ""} need${waits > 1 ? "" : "s"} a tap. Or ask it something it was really asked:` : "Nothing needs you. Ask it something it was really asked:"}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {ASKS.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => say(a.send)}
              title={a.hint || "Send this to the recording"}
              className="rounded-full border-2 border-ink bg-white px-3 py-1.5 text-left font-semibold transition-transform hover:-translate-y-0.5 hover:bg-pig/30"
            >
              {a.label}
            </button>
          ))}
          <button
            type="button"
            onClick={startOver}
            className="rounded-full border-2 border-ink/25 px-3 py-1.5 font-semibold text-slate hover:border-ink hover:text-ink"
          >
            ↺ Start over on both
          </button>
        </div>
        <p className="mt-3 leading-6 text-slate">
          My phone app and the <a href="#desktop" className="font-semibold underline underline-offset-2">desktop window</a> share a
          recording from early December. Other people&apos;s names and addresses are changed, and waits that took hours take seconds.
        </p>
      </div>
    </div>
  );
}
