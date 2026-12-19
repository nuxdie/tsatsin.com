"use client";

import Pig from "../Pig";

import { useEffect, useRef, useState } from "react";
import { loops, NODES } from "./loopdata";

// The loop as a drawing. Each real step lights the part it happened in.
const AT = {
  sense: [70, 52], event: [215, 52], run: [360, 52], hands: [505, 52], me: [650, 52],
  later: [520, 178], check: [287, 178],
};
const LABEL = { sense: "Senses", event: "Event", run: "A run", hands: "Hands", me: "Me", later: "Wake-up", check: "Second look" };
const SUB = {
  sense: "mail · chats · phone", event: "a row in Postgres", run: "agent + my brief", hands: "mail · calendar · browser",
  me: "a line, or a tap", later: "“look again Thursday”", check: "gaps come back",
};
const EDGES = [
  ["sense", "event", "M125 52 H160"], ["event", "run", "M270 52 H305"], ["run", "hands", "M415 52 H450"], ["hands", "me", "M560 52 H595"],
  ["me", "event", "M650 24 C650 -8 215 -8 215 24"],
  ["run", "check", "M345 80 C340 112 320 124 309 147"], ["check", "event", "M263 150 C252 126 240 106 230 84"],
  ["run", "later", "M385 80 C398 118 468 124 497 147"], ["later", "event", "M465 194 C400 240 182 244 182 84"],
];

function md(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((piece, i) =>
    piece.startsWith("**") ? <strong key={i}>{piece.slice(2, -2)}</strong> : <span key={i}>{piece}</span>
  );
}

const APP = { Marktplaats: "bg-[#EDA566] text-[#2D3C4D]", mail: "bg-ink text-white" };

function Thing({ a }) {
  if (a.kind === "chat")
    return (
      <div className="max-w-[92%]">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold text-slate">
          <span className={`rounded px-1.5 py-0.5 ${APP[a.via] || "bg-ink text-white"}`}>{a.via}</span>
          {a.who}
        </p>
        <p className="w-fit rounded-2xl rounded-tl-sm border-2 border-ink/15 bg-white px-4 py-2.5 leading-6">{a.text}</p>
      </div>
    );
  if (a.kind === "mine")
    return (
      <div className="ml-auto w-fit max-w-[85%] text-right">
        <p className="mb-1 text-xs font-bold text-slate">Me, {a.via}</p>
        <p className="rounded-2xl rounded-tr-sm bg-sky/50 px-4 py-2.5 text-left leading-6">{a.text}</p>
      </div>
    );
  if (a.kind === "row")
    return (
      <div className={`overflow-x-auto rounded-xl border-2 font-mono text-[12.5px] leading-5 ${a.bad ? "border-pigdeep bg-pig/20" : "border-ink/15 bg-white"}`}>
        <p className="border-b border-ink/10 px-3 py-1 text-[11px] uppercase tracking-wider text-slate">events</p>
        <p className="flex gap-3 whitespace-nowrap px-3 py-2">
          <span className="text-skydeep">{a.cols[0]}</span>
          <span className="font-bold">{a.cols[1]}</span>
          <span className="whitespace-normal text-slate">{a.cols[2]}</span>
        </p>
      </div>
    );
  if (a.kind === "term")
    return (
      <div className="overflow-hidden rounded-xl border-2 border-ink bg-ink text-chalk">
        {a.lines.map(([t, what, cmd]) => (
          <div key={t + what} className="border-b border-white/10 px-3.5 py-2.5 last:border-0">
            <p className="flex gap-3 text-sm">
              <span className="shrink-0 font-mono text-xs leading-6 text-sky">{t}</span>
              <span className="leading-6">{what}</span>
            </p>
            {cmd ? <p className="mt-0.5 overflow-x-auto whitespace-nowrap font-mono text-[12px] leading-5 text-chalk/60">$ {cmd}</p> : null}
          </div>
        ))}
      </div>
    );
  if (a.kind === "did")
    return (
      <div className="rounded-xl border-2 border-ink/15 bg-white px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate">{a.head}</p>
        <ul className="mt-2 space-y-1.5 text-[15px] leading-6">
          {a.items.map((i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-ink" aria-hidden="true" />
              <span>{i}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  if (a.kind === "ask") {
    const sent = a.state === "sent", lapsed = a.state === "lapsed";
    return (
      <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#14202B]">
        <p className="flex items-center gap-2 text-sm">
          <img src="/mochi-app/pig.png" alt="" className="h-5 w-5" />
          <span className="font-bold">Mochi</span>
          <span className="text-slate">· on my phone</span>
        </p>
        <p className="mt-2 text-sm text-slate">
          To <strong className="text-ink">{a.to}</strong> · {a.via}
        </p>
        <p className={`mt-1.5 rounded-xl border-2 px-3.5 py-2.5 leading-6 ${sent ? "border-[#EDA566] bg-[#EDA566]/15" : "border-dashed border-[#EDA566]"} ${lapsed ? "opacity-60" : ""}`}>
          {a.text}
          {sent ? <span className="ml-2 whitespace-nowrap text-xs font-semibold text-slate">{a.at} ✓</span> : null}
        </p>
        {a.state === "open" ? (
          <div className="mt-3 flex items-center gap-2.5">
            <span className="rounded-full bg-[#dfe2f9] px-4 py-1.5 text-sm font-semibold">Send it</span>
            <span className="rounded-full bg-[#dfe2f9] px-4 py-1.5 text-sm font-semibold">Deny</span>
            <span className="text-xs text-slate">until 08:57</span>
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-slate">{sent ? `Sent · ${a.at}` : "Not sent · no answer in time"}</p>
        )}
      </div>
    );
  }
  if (a.kind === "tell")
    return (
      <div className="max-w-[94%] rounded-2xl rounded-tl-sm border-2 border-ink bg-white px-4 py-3 shadow-[4px_4px_0_#F29BB0]">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold text-slate">
          <img src="/mochi-app/pig.png" alt="" className="h-4 w-4" />
          Mochi, to me
        </p>
        <p className="leading-6">{md(a.text)}</p>
        {a.options ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {a.options.map((o) => (
              <span key={o} className="rounded-full bg-[#dfe2f9] px-3.5 py-1.5 text-sm font-semibold">{o}</span>
            ))}
          </div>
        ) : null}
      </div>
    );
  if (a.kind === "verdict")
    return (
      <div className={`rounded-xl border-2 border-ink px-4 py-3 ${a.ok ? "bg-grass/15" : "bg-pig/30"}`}>
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <span className={`rounded px-1.5 py-0.5 text-white ${a.ok ? "bg-grass" : "bg-pigdeep"}`}>{a.ok ? "Holds" : "Gaps"}</span>
          <span className="text-slate">Second look · {a.by}</span>
        </p>
        <p className="mt-2 leading-6">“{a.text}”</p>
      </div>
    );
  if (a.kind === "wake")
    return (
      <p className="w-fit rounded-full border-2 border-ink bg-grass/20 px-4 py-2 text-sm font-semibold">
        ↻ Mochi returns {a.when} · {a.line}
      </p>
    );
  return null;
}

export default function Loops() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const box = useRef(null);
  const started = useRef(false);
  const loop = loops[which];
  const s = loop.steps[step];
  const seen = new Set(loop.steps.slice(0, step + 1).map((x) => x.node));

  useEffect(() => {
    if (!box.current || started.current) return;
    const quiet = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (hits) => {
        if (hits[0].isIntersecting && !started.current) {
          started.current = true;
          if (!quiet) setPlaying(true);
        }
      },
      { threshold: 0.35 }
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step < loop.steps.length - 1) setStep(step + 1);
      else setPlaying(false);
    }, 4200);
    return () => clearTimeout(t);
  }, [playing, step, loop]);

  const go = (n) => { setPlaying(false); setStep(Math.max(0, Math.min(loop.steps.length - 1, n))); };
  const pick = (i) => { setWhich(i); setStep(0); setPlaying(true); };
  const last = step === loop.steps.length - 1;

  return (
    <div ref={box}>
      <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Three real loops">
        {loops.map((l, i) => (
          <button
            key={l.id}
            type="button"
            role="tab"
            aria-selected={i === which}
            onClick={() => pick(i)}
            className={`rounded-xl border-2 border-ink px-4 py-2.5 text-left font-display font-bold transition-transform hover:-translate-y-0.5 ${i === which ? "bg-ink text-white shadow-[4px_4px_0_#F29BB0]" : "bg-white"}`}
          >
            {l.tab}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-[28px] border-2 border-ink bg-white shadow-[8px_8px_0_#8CCBE6]">
        {/* The loop itself */}
        <div className="border-b-2 border-ink bg-chalk px-3 pt-4 md:px-6">
          <svg viewBox="0 -14 720 258" className="hidden w-full md:block" role="img" aria-label={`The loop; now: ${NODES[s.node]}`}>
            <defs>
              <marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill="#14202B" />
              </marker>
              <marker id="tip-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill="#b9c4cc" />
              </marker>
            </defs>
            {EDGES.map(([from, to, d]) => {
              const on = seen.has(from) && seen.has(to);
              return <path key={from + to} d={d} fill="none" stroke={on ? "#14202B" : "#b9c4cc"} strokeWidth={on ? 2.5 : 2} strokeDasharray={on ? "" : "5 5"} markerEnd={`url(#${on ? "tip" : "tip-dim"})`} />;
            })}
            <text x="432" y="-2" textAnchor="middle" fontSize="11" fill="#4A5866">my words are events too</text>
            {Object.keys(AT).map((k) => {
              const [x, y] = AT[k], now = k === s.node, was = seen.has(k);
              return (
                <g key={k} className={now ? "loop-now" : ""} style={{ transformOrigin: `${x}px ${y}px` }}>
                  <rect x={x - 55} y={y - 28} width="110" height="56" rx="14" fill={now ? "#F29BB0" : was ? "#ffffff" : "#F3F7F9"} stroke={was ? "#14202B" : "#b9c4cc"} strokeWidth="2.5" />
                  <text x={x} y={y - 3} textAnchor="middle" fontSize="15" fontWeight="800" fill={was ? "#14202B" : "#8a97a3"} style={{ fontFamily: "var(--font-display)" }}>{LABEL[k]}</text>
                  <text x={x} y={y + 14} textAnchor="middle" fontSize="9.5" fill={was ? "#4A5866" : "#a3adb6"}>{SUB[k]}</text>
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap gap-1.5 pb-1 md:hidden" aria-hidden="true">
            {Object.keys(AT).map((k) => (
              <span key={k} className={`rounded-full border-2 px-2.5 py-0.5 text-xs font-bold ${k === s.node ? "border-ink bg-pig" : seen.has(k) ? "border-ink bg-white" : "border-ink/20 text-slate"}`}>
                {LABEL[k]}
              </span>
            ))}
          </div>

          {/* The clock of this loop */}
          <div className="mt-2 flex items-center gap-1 overflow-x-auto pb-4 pt-2">
            {loop.steps.map((x, i) => (
              <button
                key={x.t + i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Step ${i + 1}: ${x.t}`}
                aria-current={i === step}
                className={`group flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-lg px-1 py-1 text-left ${i === step ? "" : "opacity-70 hover:opacity-100"}`}
              >
                <span className={`h-2 w-full rounded-full ${i < step ? "bg-ink" : i === step ? "bg-pigdeep" : "bg-ink/15"}`}>
                  {i === step && playing ? <span key={`${which}-${step}`} className="loop-fill block h-full rounded-full bg-ink" /> : null}
                </span>
                <span className={`whitespace-nowrap font-mono text-[11px] ${i === step ? "font-bold text-ink" : "hidden text-slate md:block"}`}>{x.t}</span>
              </button>
            ))}
          </div>
        </div>

        {/* What happened at this moment */}
        <div className="grid gap-6 p-5 md:grid-cols-[0.85fr_1.15fr] md:gap-10 md:p-8">
          <div>
            <div className="float-right ml-3"><Pig scene={s.scene} size={86} /></div>
            <p className="font-mono text-sm font-bold text-skydeep">
              {loop.day} · {s.t}
            </p>
            <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em] md:text-3xl">{s.title}</h3>
            <p className="mt-3 leading-7 text-slate">{s.note}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="rounded-lg border-2 border-ink px-3.5 py-2 font-bold disabled:opacity-30" aria-label="Previous step">←</button>
              <button
                type="button"
                onClick={() => { if (last) { setStep(0); setPlaying(true); } else setPlaying(!playing); }}
                className="min-w-[6.5rem] rounded-lg border-2 border-ink bg-ink px-4 py-2 font-display font-bold text-white"
              >
                {last ? "↺ Replay" : playing ? "Pause" : "▶ Play"}
              </button>
              <button type="button" onClick={() => go(step + 1)} disabled={last} className="rounded-lg border-2 border-ink px-3.5 py-2 font-bold disabled:opacity-30" aria-label="Next step">→</button>
              <span className="text-sm text-slate">{step + 1} / {loop.steps.length}</span>
            </div>
            {last ? <p className="bubble-in mt-6 w-fit rounded-xl border-2 border-ink bg-pig/40 px-4 py-2.5 font-display text-lg font-extrabold">{loop.mine}</p> : null}
          </div>
          <div key={`${which}-${step}`} className="loop-in min-w-0 space-y-3.5">
            {s.show.map((a, i) => <Thing key={i} a={a} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
