"use client";

import { useEffect, useRef, useState } from "react";

// The recording and these pigs share the APK's local player and wardrobe.
// One script and one day's outfit, even with multiple pigs on the page.
let loading;
function player() {
  if (!loading) loading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/mochi-app/pig.js";
    script.onload = resolve;
    script.onerror = () => { loading = null; reject(); };
    document.head.appendChild(script);
  });
  return loading;
}

export default function Pig({ scene = "", cheer = 0, size = 96, outfit = "" }) {
  const canvas = useRef(null);
  const pig = useRef(null);
  const current = useRef(scene);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(canvas.current.parentElement);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    current.current = scene;
    pig.current?.update(visible, scene);
  }, [scene, visible]);
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    player().then(() => {
      if (cancelled) return;
      const clothes = outfit ? { ...window.wardrobe, dates: [[101, false, [outfit]]] } : window.wardrobe;
      pig.current = window.phonePig(canvas.current, clothes, "/mochi-app/");
      pig.current.update(true, current.current);
    }).catch(() => {}); // Keep the static portrait if the player is unavailable.
    return () => {
      cancelled = true;
      pig.current?.destroy();
      pig.current = null;
    };
  }, [visible, outfit]);
  useEffect(() => {
    if (cheer) pig.current?.cheer();
  }, [cheer]);

  return (
    <span aria-hidden="true" className="block shrink-0" style={{ width: size, height: size }}>
      <img src="/mochi-app/pig.png" alt="" width={size} height={size} />
      <canvas ref={canvas} hidden className="h-full w-full" />
    </span>
  );
}

const scenes = [
  ["mail", "Mail", "An answer came in. Mochi picks up the thread."],
  ["plan", "Plan", "Mochi sets a time to come back to it."],
  ["read", "Read", "It looks through its notes before the next step."],
  ["ask", "Ask", "One ear up. This decision needs my tap."],
  ["check", "Check", "A second look checks what actually happened."],
  ["dream", "Dream", "At night Mochi revisits the day and learns from it."],
];

export function PigAtWork() {
  const [index, select] = useState(0);
  const [outfit, wear] = useState("plain");
  const [options, setOptions] = useState([]);
  useEffect(() => {
    player().then(() => {
      const names = new Set(window.wardrobe.dates.flatMap((row) => row[2]));
      names.delete("plain");
      setOptions([...names].sort());
    }).catch(() => {});
  }, []);
  const [scene, , caption] = scenes[index];
  return (
    <div className="mt-4 border-t border-ink/15 pt-3">
      <div className="flex items-center gap-3">
        <Pig scene={scene} outfit={outfit} size={108} />
        <p aria-live="polite" className="text-sm font-semibold leading-5">{caption}</p>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label="Try Mochi’s poses">
        {scenes.map(([id, name], i) => (
          <button type="button" key={id} onClick={() => select(i)} aria-pressed={index === i}
            className={`rounded-lg border py-2 text-sm font-bold ${index === i ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:bg-pig/30"}`}>
            {name}
          </button>
        ))}
      </div>
      <label className="mt-3 flex items-center justify-between gap-2 text-sm font-bold">
        Outfit
        <select value={outfit} onChange={(e) => wear(e.target.value)}
          className="min-w-0 max-w-[75%] rounded-lg border border-ink/20 bg-white px-2 py-2 font-semibold capitalize">
          <option value="plain">Work clothes</option>
          <option value="">Today’s outfit</option>
          {options.map((name) => <option key={name} value={name}>{name.replaceAll("-", " ")}</option>)}
        </select>
      </label>
    </div>
  );
}
