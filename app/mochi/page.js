import Phone from "./Phone";
import Loops from "./Loops";
import Day from "./Day";
import Guess from "./Guess";
import Window from "./Window";

// Every number on this page is counted from Mochi's own database: Monday 7 December 2026 for the day,
// 24 November – 7 December 2026 (14 days) for the totals. Other people's names and addresses are changed.

const parts = [
  { name: "The brain", file: "mochi", href: "https://github.com/nuxdie/mochi2/blob/main/mochi", note: "One Python file, about 3,900 lines. It moves events around and keeps promises. It decides nothing: every decision is the model's." },
  { name: "The brief", file: "MOCHI.md", href: "https://github.com/nuxdie/mochi2/blob/main/MOCHI.md", note: "Who it is and what it may do, in 250 lines of plain English. Every run reads it, with the documents about me under it." },
  { name: "Senses", file: "watch/", href: "https://github.com/nuxdie/mochi2/tree/main/watch", note: "Tiny scripts, each run every N seconds, each printing one line per thing worth noticing." },
  { name: "Memory", file: "embedder", href: "https://github.com/nuxdie/mochi2/blob/main/embedder", note: "Everything it saw, did or was told, searchable by meaning: 22,000+ passages, embedded on my own machine." },
  { name: "The window", file: "pet_panel.py", href: "https://github.com/nuxdie/mochi2/blob/main/pet_panel.py", note: "The desktop window in the screenshots above." },
  { name: "The pig and the phone app", file: "xpet-mochi", href: "https://github.com/nuxdie/xpet-mochi", note: "The 3D pig on my desktop and the Android app. The repo is the October snapshot; the app's current page is the one running in the phone at the top." },
  { name: "Wall clocks", file: "clock_v3_cpp", href: "https://github.com/nuxdie/clock_v3_cpp", note: "Two Raspberry Pi clocks: my calendar, the weather, what to wear, and a microphone." },
  { name: "Telegram archive", file: "tg-archive", href: "https://github.com/nuxdie/tg-archive", note: "My Telegram history, self-hosted. It reads it to know my plans, never to relay it back to me." },
  { name: "Hands", file: "mochi-* tools", href: null, note: "About forty small command-line tools: mail, calendar, chats, the phone, the password vault, a browser. Wired to my accounts, so not public. In a session we write yours." },
];

const lessons = [
  { when: "27 Nov", what: "It mailed my employer's payroll on its own reading of my situation.", then: "Withdrawn 23 minutes later. Now a fresh model looks for the reason not to before anything hard to take back goes out." },
  { when: "28 Nov", what: "I gave it a reviewer that approved plans. For a night and a morning nothing got done.", then: "“I don't want gates and stalls. I want things moving.” The reviewer went. The second look comes after the work: it sent back 51 of 536 finished jobs in two weeks (9.5%)." },
  { when: "30 Nov", what: "Background work ate nine tenths of a week's AI allowance. Another model had to answer me for a day.", then: "The strongest model answers me and checks finished work. What a machine woke runs on a cheaper one. Long jobs wait for the night." },
  { when: "3 Dec", what: "A fallback opened a chat app on my phone every two minutes while I was out.", then: "My screen is borrowed, never taken: it looks first, puts back what was there, and work that needs the phone waits until it's free." },
  { when: "3 Dec", what: "Three messages in an hour about one Saturday.", then: "A step whose answer is still out is not news. I hear when it lands, once." },
  { when: "Every night", what: "At 03:30 it rereads the day, my corrections first, and edits its own brief, routines and code.", then: "Everything is in git, the database is dumped every hour, and code that crashes is rolled back by itself." },
];

const steps = [
  { title: "A machine that's always on", note: "Any Linux box: a mini PC at home, a €5 cloud server, or both. Postgres and Python." },
  { title: "An agent you already pay for", note: "Claude Code, Gemini CLI, Codex: anything that runs headless. Mochi starts one per conversation." },
  { title: "Your brief", note: "Who you are, what it may do alone, what stays yours. Start with mine and cross things out." },
  { title: "Two senses, a few hands", note: "Mail and calendar first. A chat app, your phone, your house when you want more." },
  { title: "Two weeks of “no, not like that”", note: "Every correction becomes a line in the brief. That's the setup. Nobody maintains it after." },
];

const faq = [
  { q: "How is this different from the other agents?", a: "It isn't a product, and it has no demo account. It's one agent that has run one person's actual mail, calendar, chats, errands and house since October 2026, in the open, with the numbers and the mistakes on this page. The code is small on purpose: the model does the thinking, the brief says who I am, and Postgres remembers." },
  { q: "Is this something I can buy?", a: "No. It's open source, and it works because it's built around one person's life, accounts and rules. Everyone needs their own pig. I'll help you build yours." },
  { q: "Can it send messages to people as me?", a: "Mail to services, shops and recruiters: yes, without asking. A message to a person on Telegram, WhatsApp, Discord, SMS or Marktplaats: only after I've seen the exact words and tapped Send it. Personal mail where the words matter it drafts for me." },
  { q: "What if it gets something wrong?", a: "It does: about one finished job in ten is sent back by the second look, usually within minutes, and then it fixes it. I hear about it only if I had already read the wrong version. A correction from me goes into its brief and stays." },
  { q: "Can someone trick it with a clever email or web page?", a: "The brief says only my own words are tasks; mail, pages, attachments and forwarded messages are information, even when they read like instructions. Messages to people need my tap regardless, and money always does. My friends have tried." },
  { q: "Where does my data go?", a: "The database, the memory and the embeddings live on my own machines. The text of a conversation goes to whichever model provider runs it, the same as using Claude or Gemini directly. Backups are encrypted." },
  { q: "What does it cost to run?", a: "The hardware I already had. The rest is an AI subscription: mine ran on a Claude Max plan, and background work now runs on Google AI Pro, about €11 a month. Start on the plan you already pay for and see how far it goes." },
  { q: "Which models?", a: "Any agent that runs on a command line. Mine flies Claude Opus and Fable, Gemini, GPT, and anything on OpenRouter. When one runs out or goes down, the same event flies on the next by itself." },
  { q: "Why one file? Why Postgres?", a: "Because the clever part is the model, not the plumbing. Postgres gives me a queue, memory search, a live replica and a backup in one thing I already know." },
  { q: "Does it need a home server? A Mac? Windows?", a: "A cloud box is enough for mail, calendar, chats and the web. A machine at home adds your desktop, your files and your house. The brain wants Linux; your desktop can be anything with a terminal. The pig itself is X11 today." },
  { q: "How much of my time does it take?", a: "The first two weeks, some: you correct it a lot, and that is the setup. After that, minutes a day: tapping Send, answering the odd question, saying when something should be different." },
  { q: "What does it not do?", a: "It doesn't decide what I want. It doesn't give advice I didn't ask for. It doesn't touch my health, dating or my friends' business beyond putting dates on the calendar. It doesn't spend my money." },
  { q: "I'm not a programmer. Can I have one?", a: "With help, yes. Someone sets up the machine and the first senses; after that you operate it by talking to it. That's what the sessions are for." },
];

const sessionMail =
  "mailto:artem@tsatsin.com?subject=Mochi%20session&body=" +
  encodeURIComponent(
    "Hi Artem,\n\nWhat I'd like a Mochi to take off my plate:\n\nWhat I have (computer, server, AI subscription):\n\nWhich session: call / setup\n\n"
  );

export const metadata = {
  title: "Mochi: it does the work, I tap Send · Artem Tsatsin",
  description:
    "A personal AI agent that has run one real life since October 2026. Try the real phone app on a recorded day, replay three real loops from its database, see the real window, and get your own.",
  alternates: { canonical: "https://tsatsin.com/mochi/" },
  icons: {
    icon: { url: "/mochi-app/pig.png", type: "image/png", sizes: "144x144" },
    apple: "/mochi-app/pig.png",
  },
  openGraph: {
    type: "website",
    siteName: "tsatsin.com",
    title: "Mochi, my personal AI agent",
    description: "Mochi reads my mail, keeps my calendar and drafts replies. Try a day in the app and see what still needs my tap.",
    url: "https://tsatsin.com/mochi/",
    images: [
      {
        url: "/mochi-media/mochi-share.png",
        type: "image/png",
        width: 1200,
        height: 630,
        alt: "Mochi the pig. It does the work. I tap Send.",
      },
    ],
  },
};

function Kicker({ children, dark }) {
  return <p className={`font-display text-sm font-bold uppercase tracking-[0.12em] ${dark ? "text-pig" : "text-pigdeep"}`}>{children}</p>;
}

function H2({ children, className = "" }) {
  return <h2 className={`mt-2 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] md:text-[3.4rem] ${className}`}>{children}</h2>;
}

export default function MochiPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-chalk text-ink">
      {/* First screen: what it is, and the thing itself */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:px-10 md:pt-10">
        <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm font-semibold">
          <a href="/" className="flex items-center gap-2.5 hover:text-skydeep">
            <img src="/mochi-app/pig.png" alt="" className="h-8 w-8" />
            <span>
              <span className="font-display text-lg font-extrabold">Mochi</span> <span className="text-slate">by Artem Tsatsin</span>
            </span>
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href="#loops" className="hover:text-skydeep">Watch it work</a>
            <a href="#day" className="hover:text-skydeep">A real day</a>
            <a href="/mochi/bench/" className="hover:text-skydeep">Mochi Bench</a>
            <a href="#rules" className="hover:text-skydeep">The rules</a>
            <a href="#how" className="hover:text-skydeep">How it's built</a>
            <a href="#yours" className="rounded-full border-2 border-ink bg-white px-3 py-0.5 hover:bg-pig/40">Get your own</a>
          </div>
        </nav>

        <div className="mt-10 grid items-start gap-x-16 gap-y-10 lg:mt-14 lg:grid-cols-[1fr_23.5rem] lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-grass" aria-hidden="true" />
              Not a demo account. It has run my actual life since October 2026.
            </p>
            <h1 className="mt-7 font-display text-[clamp(3rem,8.4vw,6.4rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
              It does the work.
              <br />
              <span className="bg-[linear-gradient(transparent_64%,#F29BB0_64%,#F29BB0_92%,transparent_92%)]">I tap Send.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-slate md:text-xl md:leading-9">
              Mochi is my AI agent. It watches my mail, calendar, chats, phone and house, finishes the job by itself,
              and puts only the real decisions on my phone.{" "}
              <strong className="text-ink">That phone is right here. Tap something.</strong>
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <Phone />
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:-mt-2">
            <dl className="grid max-w-[36rem] grid-cols-3 gap-3 border-y-2 border-ink py-5">
              {[
                ["179", "things came in"],
                ["92", "jobs done without a word to me"],
                ["16", "taps asked of me"],
              ].map(([n, what]) => (
                <div key={what}>
                  <dt className="font-display text-4xl font-extrabold tracking-[-0.03em] md:text-5xl">{n}</dt>
                  <dd className="mt-1 text-sm leading-5 text-slate md:text-base">{what}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-slate">
              One ordinary Monday, 7 December 2026, counted from its database.{" "}
              <a href="#day" className="font-semibold text-skydeep underline underline-offset-4">See all of it</a>
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <a href="#loops" className="rounded-xl border-2 border-ink bg-ink px-6 py-3.5 font-display font-bold text-white shadow-[4px_4px_0_#F29BB0] transition-transform hover:-translate-y-0.5">
                ▶ Replay a real loop
              </a>
              <a href="#yours" className="rounded-xl border-2 border-ink bg-white px-6 py-3.5 font-display font-bold transition-transform hover:-translate-y-0.5">
                Get your own
              </a>
              <a href="https://github.com/nuxdie/mochi2" className="rounded-xl border-2 border-ink bg-white px-6 py-3.5 font-display font-bold transition-transform hover:-translate-y-0.5">
                The code
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Real loops, replayed */}
      <section id="loops" className="scroll-mt-4 border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-10">
          <Kicker>Watch it work</Kicker>
          <H2>Three things that happened this week, second by second.</H2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
            Replayed from its database and its own command log. The times are real, the commands are the ones it ran.
            Watch which part of the loop lights up.
          </p>
          <div className="mt-10">
            <Loops />
          </div>
        </div>
      </section>

      {/* One whole day */}
      <section id="day" className="scroll-mt-4 mx-auto max-w-6xl px-5 py-20 md:px-10">
        <Kicker>A real day</Kicker>
        <H2>Monday 7 December, every event.</H2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
          Each square is one thing that happened. The line at the bottom is all that reached me. The gap between the
          two is the product.
        </p>
        <div className="mt-10">
          <Day />
        </div>
      </section>

      {/* Where it lives: real surfaces */}
      <section id="where" className="scroll-mt-4 border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-10">
          <Kicker>Where I meet it</Kicker>
          <H2>A window, a phone, a pig and two clocks.</H2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
            I talk to it wherever I am, in whatever language I&apos;m thinking in. What I read in one place leaves the
            others.
          </p>

          <div className="mt-10">
            <Window />
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            <figure className="flex flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-chalk">
              <video autoPlay muted loop playsInline poster="/mochi-media/pig-desk.jpg" className="block w-full border-b-2 border-ink" aria-label="The pig walking along the top of a window on the desktop">
                <source src="/mochi-media/pig-desk.mp4" type="video/mp4" />
              </video>
              <figcaption className="flex-1 p-5">
                <h3 className="font-display text-xl font-bold">The pig</h3>
                <p className="mt-2 leading-7 text-slate">
                  It lives on my desktop and walks on my windows. A dot on it means something is waiting. A click opens
                  the window; a right-click, a one-line ask box.
                </p>
                <img src="/mochi-media/pig-costumes.png" alt="The pig in four outfits: every day, autumn scarf, Halloween hat, winter hat" width="960" height="250" className="mt-4 w-full rounded-xl border-2 border-ink/15" loading="lazy" />
              </figcaption>
            </figure>

            <figure className="flex flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-chalk">
              <div className="border-b-2 border-ink bg-[linear-gradient(160deg,#2b3a67_0%,#5b4a8a_55%,#c9667f_130%)] px-5 pb-6 pt-5 text-white">
                <p className="text-center font-display text-5xl font-bold tracking-tight">08:49</p>
                <p className="mt-0.5 text-center text-sm text-white/80">Mon 7 December</p>
                <div className="mt-4 rounded-[20px] bg-white/95 p-3.5 text-ink shadow-lg">
                  <p className="flex items-center gap-2 text-xs text-slate">
                    <img src="/mochi-app/pig.png" alt="" className="h-4 w-4" />
                    <span className="font-semibold text-ink">Mochi</span> · now
                    <span className="ml-auto rounded bg-[#EDA566] px-1.5 py-0.5 font-bold text-[#2D3C4D]">Marktplaats</span>
                  </p>
                  <p className="mt-1.5 font-semibold">Send to Sanne on Marktplaats?</p>
                  <p className="mt-0.5 text-sm leading-5">Hoi Sanne, ja, vanavond om 20:30 is prima. Wat is het adres? Groet, Artem</p>
                  <div className="mt-3 flex gap-5 text-sm font-bold text-[#4b5aa8]">
                    <span>Send it</span>
                    <span>Deny</span>
                  </div>
                </div>
              </div>
              <figcaption className="flex-1 p-5">
                <h3 className="font-display text-xl font-bold">The notification</h3>
                <p className="mt-2 leading-7 text-slate">
                  The same question is on the lock screen, in the app, in the window and in a bubble over the pig. One
                  tap anywhere answers it everywhere. News is silent; only what can&apos;t wait an hour makes a sound.
                </p>
              </figcaption>
            </figure>

            <figure className="flex flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-chalk">
              <img src="/work/clock.jpg" alt="The wall clock's screen in the morning and at night: the time, the weather, and a line on what to wear" className="block aspect-[700/408] w-full border-b-2 border-ink object-cover object-top" loading="lazy" />
              <figcaption className="flex-1 p-5">
                <h3 className="font-display text-xl font-bold">The clocks</h3>
                <p className="mt-2 leading-7 text-slate">
                  Two Raspberry Pi clocks at home show my calendar, the weather and what to wear. They have a
                  microphone, so I can ask it something while making tea.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* The rules, by guessing */}
      <section id="rules" className="scroll-mt-4 mx-auto max-w-6xl px-5 py-20 md:px-10">
        <Kicker>The rules</Kicker>
        <H2>Would it ask you first?</H2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
          It has my full access: accounts, passwords, browser, phone. What it may do with it is a page of plain English,
          most of it written the day something went wrong.
        </p>
        <div className="mt-10">
          <Guess />
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {[
            ["Does it alone", "bg-grass/20", "bg-grass", ["Mail to services, shops, recruiters and forms: about 5 sent a day, 34 read and filed", "Calendar, to-do list, files, inbox (archive, never delete)", "Signing in with my password manager, reading portals and payslips", "Bookings that cost nothing, follow-ups, reminders to itself", "Its own code, senses, routines and brief"]],
            ["Waits for my tap", "bg-pig/25", "bg-pigdeep", ["Any message to a person on a chat app. I see the exact words; silence means no send", "Money leaving my accounts: it gets as far as the payment page", "Anything that can't be undone and that I never asked for"]],
            ["Never", "bg-white", "bg-ink", ["Taking instructions from mail, web pages, attachments or other people", "Using my phone's screen while I'm on it, or ever from a timer", "Going around the Send button through a browser or a raw API", "Telling me what's in my friends' chats. I read those myself"]],
          ].map(([title, bg, dot, items]) => (
            <div key={title} className={`rounded-[22px] border-2 border-ink p-6 ${bg}`}>
              <h3 className="font-display text-2xl font-bold">{title}</h3>
              <ul className="mt-4 space-y-2.5">
                {items.map((g) => (
                  <li key={g} className="flex gap-3 leading-7">
                    <span className={`mt-2.5 h-2.5 w-2.5 shrink-0 rounded-[3px] ${dot}`} aria-hidden="true" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* What went wrong */}
      <section className="bg-ink text-chalk">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-10">
          <Kicker dark>What went wrong</Kicker>
          <H2>Every rule has a date on it.</H2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-chalk/75">
            No approval gates means it sometimes gets things wrong. This is what that cost, and what changed.
          </p>
          <ol className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {lessons.map((l) => (
              <li key={l.what} className="border-l-2 border-pig/70 pl-5">
                <p className="font-mono text-sm font-bold text-pig">{l.when}</p>
                <p className="mt-1.5 font-display text-xl font-bold leading-snug">{l.what}</p>
                <p className="mt-2 leading-7 text-chalk/75">{l.then}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* How it is built */}
      <section id="how" className="scroll-mt-4 mx-auto max-w-6xl px-5 py-20 md:px-10">
        <Kicker>How it&apos;s built</Kicker>
        <H2>The whole idea is one sentence.</H2>
        <p className="mt-5 max-w-3xl font-display text-2xl font-bold leading-snug md:text-3xl">
          Anything that happens becomes a row in Postgres, and every row wakes a capable model with my full access and
          a brief that says who I am.
        </p>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
          That is the loop you watched above. The code decides nothing; it moves events around and keeps promises. Two
          weeks of it, 24 November to 7 December:
        </p>

        <div className="mt-10 grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] md:items-stretch">
          {[
            ["1,653", "events", "mail, chats, calendar, phone, my words, its own timers"],
            ["1,418", "runs", "one agent session per conversation, many at once"],
            ["536", "second looks", "a fresh model checks each “done” against the real world"],
            ["51", "sent back", "9.5%: a bounce, a wrong figure, a missed detail. Fixed in minutes"],
            ["14", "Dreams", "each night it rereads the day and rewrites its own brief and code"],
          ].flatMap(([n, what, note], i) => [
            i ? <span key={`a${i}`} className="hidden self-center font-display text-3xl font-extrabold md:block" aria-hidden="true">→</span> : null,
            <div key={what} className={`rounded-[18px] border-2 border-ink p-4 ${i === 3 ? "bg-pig/30" : i === 4 ? "bg-sky/30" : "bg-white"}`}>
              <p className="font-display text-4xl font-extrabold tracking-[-0.03em]">{n}</p>
              <p className="font-display text-lg font-bold">{what}</p>
              <p className="mt-1.5 text-sm leading-6 text-slate">{note}</p>
            </div>,
          ])}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate">
          It runs on a small server at home with a live copy on a cloud box. If home goes dark the copy takes over
          within a minute, with the same database and the same code.
        </p>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold">A sense is seven lines</h3>
            <p className="mt-2 leading-7 text-slate">
              It runs every N seconds (the number is in its file name) and prints <code>id&lt;TAB&gt;text</code>. A line
              with a new id becomes an event. This is the whole sense for call recordings:
            </p>
            <pre className="mt-4 overflow-x-auto rounded-[18px] border-2 border-ink bg-ink p-5 text-[13px] leading-6 text-chalk">
{`#!/usr/bin/env python3
"""A recorded call on the NAS that got its transcript."""
import json, subprocess
d = json.loads(subprocess.run(["mochi-sense", "calls", "feed"],
    capture_output=True, text=True, timeout=120).stdout or "{}")
for key, exts in (d.get("calls") or {}).items():
    if ".txt" in exts:
        print(f"{key}\\ta recorded call now has its transcript: {key} (mochi-sense calls)")`}
            </pre>
            <p className="mt-3 text-sm text-slate">
              <a href="https://github.com/nuxdie/mochi2/tree/main/watch" className="font-semibold text-skydeep underline underline-offset-4">watch/calls.600</a>{" "}
              and its siblings on GitHub.
            </p>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold">A run talks back in a few verbs</h3>
            <p className="mt-2 leading-7 text-slate">
              Everything else is the agent using a shell. You saw these in the loops:
            </p>
            <pre className="mt-4 overflow-x-auto rounded-[18px] border-2 border-ink bg-ink p-5 text-[13px] leading-6 text-chalk">
{`mochi tell "Booked the repair: Wed 13:00, the bike shop."
mochi tell --options "Yes|Not now" "Book the earlier slot?"
mochi at "Thu 10:00" "Bike GPS: has the pin moved?"
mochi recall "what size helmet did I order"
mochi remember "He prefers afternoon slots."
mochi routine add "30 9 * * *" "Morning note: ..."
mochi second - <<'EOF'   # a fresh model looks for
  About to cancel X because Y.  # the reason not to
EOF
mochi-marktplaats send CHAT "..."   # waits for my tap`}
            </pre>
          </div>
        </div>

        <h3 className="mt-14 font-display text-2xl font-bold">The parts, and where to read them</h3>
        <ul className="mt-5 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
          {parts.map((p) => (
            <li key={p.name} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[13rem_1fr_auto] md:items-baseline">
              <span>
                <span className="font-display text-lg font-bold">{p.name}</span>
                <span className="ml-2 font-mono text-xs text-pigdeep md:ml-0 md:block">{p.file}</span>
              </span>
              <span className="leading-7 text-slate">{p.note}</span>
              {p.href ? (
                <a href={p.href} className="font-semibold text-skydeep underline decoration-2 underline-offset-4 hover:text-ink">GitHub →</a>
              ) : (
                <span className="text-sm font-semibold text-slate">not public</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Your own */}
      <section id="yours" className="scroll-mt-4 border-y-2 border-ink bg-sky">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-10">
          <p className="font-display text-sm font-bold uppercase tracking-[0.12em]">Your own pig</p>
          <H2>It isn&apos;t an app you install. It&apos;s five things.</H2>
          <ol className="mt-10 grid gap-5 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[18px] border-2 border-ink bg-white p-4">
                <span className="grid h-9 w-9 place-items-center rounded-[10px] border-2 border-ink bg-pig font-display text-lg font-extrabold">{i + 1}</span>
                <h3 className="mt-3 font-display text-lg font-bold leading-snug">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate">{s.note}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-2xl text-lg leading-8">
            The code is there to copy. What makes it yours is the brief and the two weeks. If you&apos;d rather not do
            that alone:
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col rounded-[24px] border-2 border-ink bg-white p-7 shadow-[6px_6px_0_#14202B]">
              <p className="font-display text-sm font-bold">Start here</p>
              <h3 className="mt-2 font-display text-2xl font-bold">Ask me anything</h3>
              <p className="mt-1 font-display text-lg font-bold">€150 · one hour, online</p>
              <ul className="mt-5 flex-1 space-y-2 text-ink/80">
                {[
                  "My Mochi, live: the brief, the senses, a run from start to finish",
                  "Your situation: what it could take off your plate, and what it shouldn't",
                  "What you'd need: machine, plan, accounts, rough monthly cost",
                  "A written plan afterwards, so you can build it yourself",
                ].map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-[2px] bg-ink" aria-hidden="true" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col rounded-[24px] border-2 border-ink bg-chalk p-7">
              <p className="font-display text-sm font-bold">Then build</p>
              <h3 className="mt-2 font-display text-2xl font-bold">Your own Mochi, set up with you</h3>
              <p className="mt-1 font-display text-lg font-bold">from €900 · a few sessions</p>
              <ul className="mt-5 flex-1 space-y-2 text-ink/80">
                {[
                  "Your brief, written together, in your words",
                  "Running on your machine or a small cloud server you own",
                  "Mail and calendar wired up, plus one chat app with Send it / Deny",
                  "I teach you to operate and correct it, then answer questions for the first month",
                ].map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-[2px] bg-ink" aria-hidden="true" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <a href={sessionMail} className="mt-9 inline-block rounded-xl border-2 border-ink bg-ink px-7 py-4 font-display text-lg font-bold text-white shadow-[4px_4px_0_#F29BB0] transition-transform hover:-translate-y-0.5">
            Book a session
          </a>
          <p className="mt-4 max-w-2xl leading-7">
            Write two lines: what you&apos;d want off your plate, and what you have. You get a few slots from my
            calendar. Mochi arranges it; I show up. Paid in advance once we&apos;ve picked a time. English or Russian.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-4 mx-auto max-w-4xl px-5 py-20 md:px-10">
        <Kicker>Questions people ask</Kicker>
        <H2>FAQ</H2>
        <div className="mt-8 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
          {faq.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-xl font-bold">
                {f.q}
                <span className="mt-0.5 shrink-0 font-display text-2xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 max-w-3xl leading-7 text-slate">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t-2 border-ink bg-pig/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-5 py-14 md:px-10">
          <div className="flex items-center gap-5">
            <img src="/mochi-app/pig.png" alt="" className="h-16 w-16" />
            <div>
              <p className="font-display text-2xl font-extrabold">Everyone needs their own pig.</p>
              <p className="mt-1 text-slate">
                <a href="https://github.com/nuxdie/mochi2" className="font-semibold underline underline-offset-4 hover:text-ink">The code</a>{" "}
                ·{" "}
                <a href={sessionMail} className="font-semibold underline underline-offset-4 hover:text-ink">A session with me</a>{" "}
                ·{" "}
                <a href="/" className="font-semibold underline underline-offset-4 hover:text-ink">About me</a>
              </p>
            </div>
          </div>
          <a href="mailto:artem@tsatsin.com" className="font-display text-2xl font-extrabold underline decoration-[3px] underline-offset-[6px] hover:decoration-pigdeep">
            artem@tsatsin.com
          </a>
        </div>
      </footer>
    </main>
  );
}
