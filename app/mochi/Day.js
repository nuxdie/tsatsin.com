"use client";

import { useState } from "react";
import day from "./day.json";

// Monday 7 December 2026, from the events and said tables: every dot is one row.
const ROWS = [
  { name: "My own words", note: "the pig, the phone app", color: "#C9667F" },
  { name: "Mail", note: "what got past the machine-mail filter", color: "#2F7FA6" },
  { name: "Friends' chats", note: "read for plans, never relayed", color: "#2F7FA6" },
  { name: "Phone, calendar, house", note: "calls, where I am, recordings, a seller", color: "#2F7FA6" },
  { name: "Its own timers", note: "wake-ups it set, routines", color: "#5FAE4E" },
  { name: "Its own checks", note: "second looks, and what they sent back", color: "#14202B" },
];
const W = 960, LEFT = 0, ROW = 34, TOP = 8;
const x = (m) => LEFT + (m / 1440) * (W - LEFT);

function spread(list) {
  // dots that fall in the same ten minutes stack, so a busy moment reads as a pile
  const piles = {};
  return list.map((m) => {
    const k = Math.floor(m / 9);
    piles[k] = (piles[k] || 0) + 1;
    return [m, piles[k] - 1];
  });
}

export default function Day() {
  const [only, setOnly] = useState(null);
  const rows = ROWS.map((r, i) => ({ ...r, dots: spread(day.events.filter((e) => e[1] === i).map((e) => e[0])) }));
  const told = spread(day.said.filter((s) => !s[1]).map((s) => s[0]));
  const asked = spread(day.said.filter((s) => s[1]).map((s) => s[0]));
  const H = TOP + ROWS.length * ROW + 78;
  const base = TOP + ROWS.length * ROW + 44;
  const cameIn = day.events.filter((e) => e[1] !== 5).length;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [String(cameIn), "things came in", "39 of them were me talking to it"],
          ["92", "jobs finished without a word to me", "of 152 it worked on"],
          ["16", "times it asked for my tap", "12 of them a message to a person"],
          ["8", "of its own “done”s sent back", "by 63 second looks"],
        ].map(([n, what, note]) => (
          <div key={what} className="rounded-[18px] border-2 border-ink bg-white p-4">
            <p className="font-display text-4xl font-extrabold tracking-[-0.03em]">{n}</p>
            <p className="mt-1 font-semibold leading-5">{what}</p>
            <p className="mt-1 text-sm text-slate">{note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-[28px] border-2 border-ink bg-white p-4 md:p-7">
        <div className="grid grid-cols-[7.25rem_1fr] gap-x-3 md:grid-cols-[13rem_1fr] md:gap-x-5">
          <div style={{ paddingTop: 0 }}>
            {rows.map((r, i) => (
              <button
                key={r.name}
                type="button"
                onMouseEnter={() => setOnly(i)}
                onMouseLeave={() => setOnly(null)}
                onFocus={() => setOnly(i)}
                onBlur={() => setOnly(null)}
                onClick={() => setOnly((cur) => (cur === i ? null : i))}
                className="block w-full text-left"
                style={{ height: `${(ROW / H) * 100}%` }}
              >
                <span className="flex items-baseline justify-between gap-1.5 md:gap-2">
                  <span className={`truncate text-[11px] font-bold md:text-sm ${only === null || only === i ? "" : "opacity-30"}`}>{r.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate md:text-xs">{r.dots.length}</span>
                </span>
              </button>
            ))}
            <p className="pt-3 text-[11px] font-bold text-pigdeep md:text-sm" style={{ marginTop: `${(30 / H) * 100}%` }}>What reached me <span className="font-mono text-[10px] font-normal text-slate md:text-xs">73</span></p>
          </div>
          <div className="min-w-0 overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[34rem] md:min-w-[40rem]" role="img" aria-label="Every event of Monday 7 December 2026 on a 24-hour line, by where it came from, and under it every message that reached me">
              {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
                <g key={h}>
                  <line x1={x(h * 60)} x2={x(h * 60)} y1={0} y2={H - 16} stroke="#14202B" strokeOpacity={h % 6 ? 0.07 : 0.16} />
                  <text x={Math.min(x(h * 60) + 4, W - 34)} y={H - 3} fontSize="12" fill="#4A5866" fontFamily="monospace">{String(h % 24).padStart(2, "0")}:00</text>
                </g>
              ))}
              <rect x={x(140)} y={0} width={x(615) - x(140)} height={H - 16} fill="#14202B" opacity="0.05" />
              <text x={x(150)} y={14} fontSize="12" fill="#4A5866">I'm asleep. It isn't.</text>
              {rows.map((r, i) => (
                <g key={r.name} opacity={only === null || only === i ? 1 : 0.12}>
                  <line x1="0" x2={W} y1={TOP + i * ROW + ROW - 5} y2={TOP + i * ROW + ROW - 5} stroke="#14202B" strokeOpacity="0.1" />
                  {r.dots.map(([m, n], j) => (
                    <rect key={j} x={x(m) - 2.5} y={TOP + i * ROW + ROW - 11 - Math.min(n, 4) * 5.5} width="5" height="5" rx="1" fill={r.color}>
                      <title>{`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} · ${r.name}`}</title>
                    </rect>
                  ))}
                </g>
              ))}
              <line x1="0" x2={W} y1={base + 8} y2={base + 8} stroke="#C9667F" strokeWidth="2" />
              {told.map(([m, n], j) => (
                <circle key={`t${j}`} cx={x(m)} cy={base - Math.min(n, 3) * 7} r="3" fill="#fff" stroke="#C9667F" strokeWidth="1.6">
                  <title>{`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} · a message to me`}</title>
                </circle>
              ))}
              {asked.map(([m, n], j) => (
                <circle key={`a${j}`} cx={x(m)} cy={base - 22 - Math.min(n, 2) * 8} r="4.2" fill="#C9667F" stroke="#14202B" strokeWidth="1.4">
                  <title>{`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} · asked for my tap`}</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-[2px] bg-skydeep" /> something happened</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-[2px] bg-grass" /> it woke itself</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border-2 border-pigdeep bg-white" /> a message to me (63 of 73 were answers in conversations I was in)</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border border-ink bg-pigdeep" /> it asked for my tap</span>
        </div>
      </div>
    </div>
  );
}
