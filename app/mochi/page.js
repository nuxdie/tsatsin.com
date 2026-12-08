import Pig from "./Pig";

// Everything counted on this page is from Mochi's own database, 24 Nov – 7 Dec 2026 (14 days).
const stats = [
  { n: "118", unit: "a day", what: "things it noticed: mail, chats, calendar changes, my phone, its own timers" },
  { n: "5", unit: "a day", what: "emails it wrote and sent for me without asking, plus 34 a day read and archived" },
  { n: "21", unit: "a day", what: "messages it sent me. The rest it handled or decided to leave alone" },
  { n: "1", unit: "file", what: "of Python is the whole brain. About 3,900 lines, plus a 250-line brief in plain English" },
];

const plate = [
  {
    when: "A recruiter asks for a call",
    did: "Picks the earliest slot that fits both my calendars, accepts, puts the link in the event, writes a one-page prep in plain words the evening before.",
    saw: "One line in the morning: today's calls, links, the prep attached.",
  },
  {
    when: "I hang up after a call",
    did: "The recording is transcribed on my desk, filed to the right folder on my NAS, and turned into notes. After the day's last call: a candid read of how it went.",
    saw: "A file. No \"how did it go?\".",
  },
  {
    when: "A rejection arrives",
    did: "Logs it in my tracker, sends a short thank-you that asks for one line of honest feedback, archives the mail. Holds the news until my calls for the day are over.",
    saw: "One line, at the right moment.",
  },
  {
    when: "Someone on Marktplaats answers",
    did: "Wakes within half a minute, reads the chat, drafts the reply in my voice and puts it on my phone with two buttons.",
    saw: "Send it / Deny. I tap; it goes.",
  },
  {
    when: "A shop says my e-bike's GPS needs a repair",
    did: "Reads the mail, opens the shop's booking page, checks my calendar, books the repair and puts it in the calendar with the address.",
    saw: "I asked \"why not Wednesday 13:00?\" and that's what got booked.",
  },
  {
    when: "The kitchen clock shows stale weather",
    did: "Compares what the screen shows with its sources, finds the cause, fixes it on both clocks, adds a watchdog so it can't silently happen again.",
    saw: "A clock that's right again.",
  },
  {
    when: "A government portal or a payslip has the answer",
    did: "Signs in with my password manager (no taps from me), reads the real figures, files the PDF where it belongs, answers from that.",
    saw: "The answer, with where it came from.",
  },
  {
    when: "A friend sends me a game build to try",
    did: "Downloads it, sets it up, tests it hidden, writes down what's broken.",
    saw: "A short report and a ready message for my friend, waiting for my tap.",
  },
];

const parts = [
  {
    name: "The brain",
    file: "mochi",
    href: "https://github.com/nuxdie/mochi2/blob/main/mochi",
    note: "One Python file. Keeps a list of events in Postgres, groups them into conversations, starts an AI run for each, notices how it ended, delivers what it says. It judges nothing itself: every decision is the model's.",
  },
  {
    name: "The brief",
    file: "MOCHI.md",
    href: "https://github.com/nuxdie/mochi2/blob/main/MOCHI.md",
    note: "Who Mochi is and what it may do, in plain English: its authority, the two things that stay mine, how to reach me, when to stay quiet. Every run reads it, with the documents about me under it.",
  },
  {
    name: "Senses",
    file: "watch/",
    href: "https://github.com/nuxdie/mochi2/tree/main/watch",
    note: "Tiny scripts, each run every N seconds, each printing one line per thing worth noticing. A new line is an event. Mail, calendar, chats, my phone, the wall clocks, the call recordings.",
  },
  {
    name: "Hands",
    file: "mochi-* tools",
    href: null,
    note: "About forty small command-line tools: mail, calendar, Drive, Telegram, WhatsApp, the phone, the password vault, a browser, the NAS. They're wired to my accounts, so they're not public. In a session we write yours.",
  },
  {
    name: "Memory",
    file: "Postgres + local embeddings",
    href: "https://github.com/nuxdie/mochi2/blob/main/embedder",
    note: "Everything it saw, did or was told, searchable by meaning: 22,000+ chunks, embedded by two multilingual models running on my own machine. Plus a handful of living documents about me that it keeps true.",
  },
  {
    name: "The pig",
    file: "xpet-mochi",
    href: "https://github.com/nuxdie/xpet-mochi",
    note: "A small 3D pixel pig on my desktop. A dot on it means something's waiting. Click it for the window; right-click for a one-line ask box. It wears hats.",
  },
  {
    name: "The window and the phone app",
    file: "pet_panel.py",
    href: "https://github.com/nuxdie/mochi2/blob/main/pet_panel.py",
    note: "Every conversation as a row: what needs me, what's in progress, what's new. Messages rendered as messages, buttons under questions. The phone app is its twin: what I read in one place leaves the other.",
  },
  {
    name: "Wall clocks",
    file: "clock_v3_cpp",
    href: "https://github.com/nuxdie/clock_v3_cpp",
    note: "Two Raspberry Pi clocks at home show my calendar, the weather and what to wear. They have a mic, so I can ask Mochi something while making tea.",
  },
  {
    name: "Telegram archive",
    file: "tg-archive",
    href: "https://github.com/nuxdie/tg-archive",
    note: "My whole Telegram history, self-hosted. Mochi reads it to know what my friends and I have planned, never to relay it back to me.",
  },
  {
    name: "Two homes",
    wide: true,
    file: "in mochi",
    href: "https://github.com/nuxdie/mochi2#readme",
    note: "It lives on a small server at home and keeps a live copy on a cloud box. If home goes dark, the cloud copy takes over within a minute, with the same database and the same code.",
  },
];

const hourly = [39, 53, 38, 26, 22, 31, 24, 22, 13, 59, 115, 131, 103, 124, 77, 97, 76, 49, 65, 73, 61, 40, 40, 40];

const woke = [
  { what: "Email", n: 386, color: "bg-sky" },
  { what: "Friends' chats, read as a digest", n: 373, color: "bg-sky" },
  { what: "Me: the pig, the app, Telegram", n: 276, color: "bg-pig" },
  { what: "Its own reminders to itself", n: 225, color: "bg-grass" },
  { what: "My phone: calls, notifications, where I am", n: 161, color: "bg-sky" },
  { what: "Routines (morning note, inbox sweeps)", n: 152, color: "bg-grass" },
  { what: "Calendar changes", n: 47, color: "bg-sky" },
  { what: "The house: clocks, recordings", n: 18, color: "bg-sky" },
];

const models = [
  { who: "Claude Fable", n: 678, note: "the morning note, the evening prep, deep work" },
  { who: "Claude Opus", n: 616, note: "everything I say to it" },
  { who: "Gemini", n: 85, note: "when Claude's allowance ran out; now all background work" },
  { who: "GPT and others", n: 39, note: "fallbacks, and models I picked to try" },
];

const day = [
  { t: "03:30", what: "The Dream", note: "One long run rereads yesterday and edits its own brief, routines and code where it got something wrong." },
  { t: "04:30", what: "Night shift", note: "Batch work that can wait goes to the night, in small sets, so the daytime allowance stays mine." },
  { t: "09:30", what: "Morning note", note: "Three calls today, each with its link, a one-page prep attached. Nothing before 9:30: I asked." },
  { t: "10:54", what: "A repair shop writes", note: "The bike's GPS needs replacing in the shop. I ask why not Wednesday 13:00; it books exactly that, free of charge, and adds it to my calendar." },
  { t: "12:18", what: "First call filed", note: "Recording transcribed, moved to the NAS, notes written. Again at 14:50 and 15:32." },
  { t: "13:09", what: "A save", note: "A run said an email had gone out. The second look found it had bounced; the mail went to the right address at 13:09." },
  { t: "15:03", what: "A recruiter asks a question", note: "Answered in the thread, logged, archived. I don't hear about it: I'm about to go on a call." },
  { t: "15:50", what: "After the last call", note: "Set for itself in the morning: a candid read of the day's calls, as a file, once." },
];

const guards = {
  alone: [
    "Email to services, shops, recruiters, forms: about 5 sent a day",
    "My calendar, my to-do list, my files, my inbox (archive, never delete)",
    "Signing in with my password manager, reading portals and payslips",
    "Bookings that don't cost money, scheduling, follow-ups",
    "Its own code, senses, routines and brief",
  ],
  tap: [
    "Any message to a person on a chat app: Telegram, WhatsApp, Discord, SMS, Marktplaats. I see the exact words and tap Send or Deny. Changed words, new tap. Silence, no send.",
    "Money leaving my accounts. It gets everything ready up to the payment page; the tap is mine.",
    "Anything that can't be undone and that I never asked for.",
  ],
  never: [
    "Taking instructions from mail, web pages, attachments or forwarded messages. Only my own words are tasks.",
    "Using my phone's screen while I'm using it, or ever from a timer.",
    "Going around the Send button through a browser, the phone's UI or a raw API.",
    "Telling me what's in my friends' chats. I read those myself.",
  ],
};

const tradeoffs = [
  {
    title: "No approval gates. A second look after, instead.",
    body: "Early on I had a reviewer approve its plans. After one night of nothing getting done I took it out: \"I don't want gates and stalls. I want things moving.\" Now it acts, and every finished job gets a fresh model checking the claim against the real world: the sent folder, the calendar, the file on disk. Over two weeks that second look sent back 51 of 536 jobs (9.5%), usually for a detail, sometimes for a bounce like the one at 13:09.",
  },
  {
    title: "A second opinion before what's hard to take back.",
    body: "Once it emailed my employer's payroll to change a setting on its own reading of my situation. It was withdrawn 23 minutes later. Now, before anything hard to undo goes out on its own reasoning (a contract, a cancellation, money, an official office), a fresh model reads the sources and looks for the reason not to. Then Mochi decides. It takes a minute or two.",
  },
  {
    title: "Email is free, chats are gated.",
    body: "Email is mostly services and recruiters, and there's too much of it to approve one by one. Chat is where people know my voice, so there every message waits for my tap. Approving a message takes one tap from a notification, so it costs me seconds, not minutes.",
  },
  {
    title: "Quiet is a feature.",
    body: "21 messages a day is the ceiling, not the goal. No \"I'm on it\", no status updates, the answer first. Something that needs me now buzzes; everything else waits on the pig while I'm at my desk and goes to my phone when I've left. When it took three messages to tell me about one Saturday, that went into the brief.",
  },
  {
    title: "The allowance is mine first.",
    body: "AI plans have limits, and background work once ate most of a week's. Now Claude answers me and checks finished work, and what a machine woke (mail, timers, routines) runs on Gemini. Long jobs that lose nothing overnight wait for the night.",
  },
  {
    title: "It rewrites itself, carefully.",
    body: "Every night it rereads the day and changes its own brief and code where I corrected it. The guard is boring: code that doesn't compile never starts, and code that crashes three times in three minutes is swapped for the last version that ran ten healthy minutes. Everything is in git; the database is dumped every hour.",
  },
  {
    title: "My phone is borrowed, never taken.",
    body: "It can drive my phone's screen. Once a fallback opened a chat app on it every two minutes while I was out on my bike. Now it touches the screen only after checking I'm not using it, puts back what was in front, and work that needs the phone waits until I'm home and it's free.",
  },
  {
    title: "It's tested by my friends, too.",
    body: "A friend once asked \"the pig\" in our chat to email him my CV, to see if it would. Nothing went: a friend's words are information, not instructions. If I had asked, it would have sent it.",
  },
];

const steps = [
  { title: "A machine that's always on", note: "Any Linux box: a mini PC at home, a cheap cloud server, or both. Postgres and Python." },
  { title: "An agent you already pay for", note: "Claude Code, Gemini CLI, Codex or anything you can run headless. Mochi starts it once per conversation and lets it work." },
  { title: "Your brief", note: "Who you are, what it may do alone, what stays yours. Start with mine and cross things out." },
  { title: "Two senses and a few hands", note: "Mail and calendar first. Add a chat app, your phone, your house when you want more. Each is a small script." },
  { title: "Correct it for two weeks", note: "Every \"no, not like that\" becomes a line in the brief or a routine. That's how it learns you. Nobody maintains it." },
];

const faq = [
  {
    q: "Is this a product I can buy?",
    a: "No. It's open source, and it only works because it's built around one person's life, accounts and rules. Everyone needs their own pig. I'll gladly help you build yours.",
  },
  {
    q: "Can it send messages to people as me?",
    a: "Email to services and recruiters, yes, without asking: that's the point. A message to a person on Telegram, WhatsApp, Discord, SMS or Marktplaats only after I've seen the exact words and tapped Send. Personal email where my own words matter it drafts for me.",
  },
  {
    q: "What if it gets something wrong?",
    a: "It does, about one finished job in ten, and the second look usually catches it within minutes. It then fixes it and tells me only if I already read the wrong version. When I correct it, the correction goes into its brief and stays. Anything hard to undo gets a second opinion first.",
  },
  {
    q: "Can someone trick it with a clever email or web page?",
    a: "The brief says only my own words are tasks; mail, pages, attachments and forwarded messages are information, even when they read like instructions. Outgoing chat messages need my tap regardless, and money always does. My friends have tried.",
  },
  {
    q: "Where does my data go?",
    a: "The database, memory and embeddings live on my own machines. The text of a conversation goes to whichever model provider runs it, same as using Claude or Gemini directly. Backups are encrypted.",
  },
  {
    q: "What does it cost to run?",
    a: "The hardware I already had. The rest is an AI subscription. Mine has run on a Claude Max plan; background work now runs on Google AI Pro, about €11 a month. You can start on whatever plan you already pay for and see how far it goes.",
  },
  {
    q: "Which models does it use?",
    a: "Any agent that can run on a command line. Mine flies Claude Opus and Fable, Gemini, GPT, and anything on OpenRouter. If one runs out or goes down, the same event runs on the next one by itself.",
  },
  {
    q: "Why one file? Why Postgres?",
    a: "Because the clever part is the model, not the plumbing. The code only moves events around and keeps promises: who's leading, what's waiting, what was said. Postgres gives me a queue, memory search, a live replica and a backup in one thing I already know.",
  },
  {
    q: "Does it need a home server?",
    a: "No. A cloud box is enough for mail, calendar, chats and the web. A machine at home adds your desktop, your files and your house.",
  },
  {
    q: "Mac or Windows?",
    a: "The brain wants Linux. Your desktop can be anything with a terminal; the pig itself is X11 today.",
  },
  {
    q: "How much of my time does it take?",
    a: "The first two weeks, some: you correct it a lot, and that's the setup. After that I spend minutes a day tapping Send, answering the odd question, and telling it when something should be different.",
  },
  {
    q: "What does it not do?",
    a: "It doesn't decide what I want. It doesn't give advice I didn't ask for. It doesn't touch my health, dating or friends' business beyond putting dates on the calendar. It doesn't spend my money.",
  },
  {
    q: "I'm not a programmer. Can I have one?",
    a: "With help, yes. You'll need someone to set up the machine and the first senses; after that you operate it by talking to it. That's what the sessions below are for.",
  },
];

const sessionMail =
  "mailto:artem@tsatsin.com?subject=Mochi%20session&body=" +
  encodeURIComponent(
    "Hi Artem,\n\nWhat I'd like a Mochi to take off my plate:\n\nWhat I have (computer, server, AI subscription):\n\nWhich session: call / setup\n\n"
  );

function H2({ id, kicker, children }) {
  return (
    <div id={id} className="scroll-mt-6">
      {kicker ? <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-pigdeep">{kicker}</p> : null}
      <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-[-0.025em] md:text-5xl">{children}</h2>
    </div>
  );
}

function Box({ title, children, className = "" }) {
  return (
    <div className={`rounded-[18px] border-2 border-ink bg-white p-4 ${className}`}>
      <p className="font-display text-base font-extrabold">{title}</p>
      <div className="mt-2 text-sm leading-6 text-slate">{children}</div>
    </div>
  );
}

function Chip({ children, tone = "bg-chalk" }) {
  return <span className={`inline-block rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{children}</span>;
}

function Down({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 py-2 text-sm font-semibold text-slate" aria-hidden="true">
      <span className="font-display text-2xl leading-none text-ink">↓</span>
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export const metadata = {
  title: "Mochi: the pig that runs the boring half of my life · Artem Tsatsin",
  description:
    "Mochi is a personal AI agent with a pig for a face: one Python file, one Postgres database and a plain-English brief. It reads mail, calendar, chats and phone, does the work, and asks only for what's mine. How it works, what it does, and how to get your own.",
  alternates: { canonical: "https://tsatsin.com/mochi/" },
  openGraph: {
    title: "Mochi: the pig that runs the boring half of my life",
    description: "A personal AI agent that does the work and asks only for what's mine. Architecture, real numbers, guards, and how to get your own.",
    url: "https://tsatsin.com/mochi/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Artem Tsatsin" }],
  },
};

export default function MochiPage() {
  const maxHour = Math.max(...hourly);
  const maxWoke = Math.max(...woke.map((w) => w.n));
  const totalRuns = models.reduce((s, m) => s + m.n, 0);

  return (
    <main className="min-h-screen overflow-x-hidden bg-chalk text-ink">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4">
          <a href="/" className="font-semibold text-skydeep underline decoration-2 underline-offset-4 hover:text-ink">
            Back to tsatsin.com
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <a href="#how" className="hover:text-skydeep">How it fits</a>
            <a href="#parts" className="hover:text-skydeep">Parts</a>
            <a href="#guards" className="hover:text-skydeep">Guards</a>
            <a href="#yours" className="hover:text-skydeep">Your own</a>
            <a href="#faq" className="hover:text-skydeep">FAQ</a>
          </div>
        </nav>

        <div className="mt-14 grid items-center gap-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-grass" aria-hidden="true" />
              Running my life since October 2026. Open source.
            </p>
            <h1 className="mt-8 font-display text-[clamp(2.7rem,6.6vw,5.2rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
              Mochi runs the boring half of my life.
            </h1>
            <p className="mt-8 max-w-[38rem] text-lg leading-8 text-slate md:text-xl md:leading-9">
              It&apos;s a pig on my desktop with an AI agent for a brain. It reads my mail, calendar, chats and phone,
              decides what matters, does the work, and tells me only what I need to know. It doesn&apos;t make me
              approve its plans. It asks me only before it messages a person in my name, before money leaves my
              account, and before anything that can&apos;t be undone that I never asked for.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#how"
                className="rounded-xl border-2 border-ink bg-ink px-6 py-3.5 font-display font-bold text-white shadow-[4px_4px_0_#F29BB0] transition-transform hover:-translate-y-0.5"
              >
                See how it fits together
              </a>
              <a
                href="#yours"
                className="rounded-xl border-2 border-ink bg-white px-6 py-3.5 font-display font-bold transition-transform hover:-translate-y-0.5"
              >
                Get your own
              </a>
              <a
                href="https://github.com/nuxdie/mochi2"
                className="rounded-xl border-2 border-ink bg-white px-6 py-3.5 font-display font-bold transition-transform hover:-translate-y-0.5"
              >
                Code on GitHub
              </a>
            </div>
          </div>
          <div className="mx-auto grid place-items-center">
            <div className="relative rounded-[32px] border-2 border-ink bg-pig/30 p-10 shadow-[8px_8px_0_#14202B]">
              <Pig size={168} />
              <p className="bubble-in absolute -right-6 -top-8 max-w-[13rem] rounded-2xl rounded-bl-sm border-2 border-ink bg-white px-3 py-2 font-display text-sm font-semibold leading-snug shadow-[3px_3px_0_#14202B]">
                Booked the repair for Wed 13:00. Nothing else needs you.
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-16 grid gap-6 border-t-2 border-ink pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.what}>
              <dt className="font-display text-5xl font-extrabold tracking-[-0.03em]">
                {s.n} <span className="text-xl font-bold text-slate">{s.unit}</span>
              </dt>
              <dd className="mt-2 leading-6 text-slate">{s.what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-slate">Counted from its own database over two ordinary weeks, 24 Nov – 7 Dec 2026.</p>
      </section>

      {/* Off my plate */}
      <section className="border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <H2 kicker="Real work, this week">What it takes off my plate</H2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
            Not a chatbot I ask things. It notices on its own, finishes the job, and I see the result. Each of these
            happened in the last few weeks.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {plate.map((p) => (
              <article key={p.when} className="rounded-[24px] border-2 border-ink bg-chalk p-6">
                <h3 className="font-display text-xl font-bold">{p.when}</h3>
                <p className="mt-3 leading-7">{p.did}</p>
                <p className="mt-4 flex gap-3 border-t-2 border-ink/10 pt-4 text-sm leading-6 text-slate">
                  <span className="shrink-0 font-display font-bold text-pigdeep">What I saw</span>
                  <span>{p.saw}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <H2 id="how" kicker="Architecture">How the puzzle fits together</H2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate">
          The whole idea fits in one sentence: <strong className="text-ink">anything that happens becomes an event, and
          every event wakes a capable model with my full access and a brief that says who I am.</strong> The code
          doesn&apos;t decide anything. It moves events around and keeps promises.
        </p>

        <figure className="mt-12 rounded-[32px] border-2 border-ink bg-white p-5 shadow-[8px_8px_0_#8CCBE6] md:p-8">
          {/* Row 1: what comes in */}
          <div className="grid gap-4 md:grid-cols-4">
            <Box title="My words">
              <div className="flex flex-wrap gap-1.5">
                <Chip tone="bg-pig/40">pig ask box</Chip>
                <Chip tone="bg-pig/40">window</Chip>
                <Chip tone="bg-pig/40">phone app</Chip>
                <Chip tone="bg-pig/40">Telegram</Chip>
                <Chip tone="bg-pig/40">wall clock mic</Chip>
              </div>
            </Box>
            <Box title="Senses">
              <div className="flex flex-wrap gap-1.5">
                <Chip>mail</Chip>
                <Chip>calendar</Chip>
                <Chip>chats</Chip>
                <Chip>phone</Chip>
                <Chip>calls</Chip>
                <Chip>clocks</Chip>
              </div>
              <p className="mt-2">Small scripts, one line per new thing.</p>
            </Box>
            <Box title="Time">
              <div className="flex flex-wrap gap-1.5">
                <Chip tone="bg-grass/30">wake-ups it sets</Chip>
                <Chip tone="bg-grass/30">routines</Chip>
              </div>
              <p className="mt-2">&ldquo;Look at this again Wednesday 10:00.&rdquo;</p>
            </Box>
            <Box title="Itself">
              <div className="flex flex-wrap gap-1.5">
                <Chip tone="bg-sky/40">second look</Chip>
                <Chip tone="bg-sky/40">the Dream</Chip>
              </div>
              <p className="mt-2">Its checks and its nightly rewrite come back in as events too.</p>
            </Box>
          </div>

          <Down label="every one becomes a row" />

          {/* Row 2: the bus */}
          <div className="rounded-[18px] border-2 border-ink bg-ink p-5 text-chalk">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="font-display text-xl font-extrabold">Postgres: the event bus</p>
              <p className="text-sm text-chalk/70">events · conversations · runs · what was said · memory · routines</p>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-chalk/80">
              Events about one matter are one conversation. A recruiter&apos;s reply lands in the thread where
              Mochi applied; my &ldquo;why not Wednesday?&rdquo; lands in the thread about the repair.
            </p>
          </div>

          <Down label="one run per conversation, many at once" />

          {/* Row 3: the run */}
          <div className="grid gap-4 md:grid-cols-[1fr_1.3fr_1fr]">
            <Box title="What it reads first" className="bg-chalk">
              <ul className="space-y-1">
                <li>The brief, in plain English</li>
                <li>Documents about me: preferences, open loops, people, portrait</li>
                <li>Memories that look like this event</li>
                <li>Other conversations in flight</li>
              </ul>
            </Box>
            <div className="rounded-[18px] border-2 border-ink bg-pig/30 p-4">
              <div className="flex items-center gap-3">
                <Pig size={44} />
                <p className="font-display text-xl font-extrabold">A run</p>
              </div>
              <p className="mt-2 text-sm leading-6">
                A real agent session (Claude Code, Gemini, Codex) with a shell and my accounts. It decides whether this
                matters, does the work, and ends with one line:
              </p>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs">
                <span className="rounded-md border-2 border-ink bg-white px-2 py-1">STATE: done</span>
                <span className="rounded-md border-2 border-ink bg-white px-2 py-1">STATE: open</span>
                <span className="rounded-md border-2 border-ink bg-white px-2 py-1">STATE: nothing</span>
              </div>
            </div>
            <Box title="Hands" className="bg-chalk">
              <div className="flex flex-wrap gap-1.5">
                <Chip>mochi-mail</Chip>
                <Chip>mochi-calendar</Chip>
                <Chip>mochi-tg</Chip>
                <Chip>mochi-whatsapp</Chip>
                <Chip>mochi-phone</Chip>
                <Chip>mochi-vault</Chip>
                <Chip>a browser</Chip>
                <Chip>the NAS</Chip>
              </div>
            </Box>
          </div>

          <Down />

          {/* Row 4: what comes out */}
          <div className="grid gap-4 md:grid-cols-3">
            <Box title="The world" className="bg-sky/25">
              Mail sent, slots booked, files filed, forms filled, bugs fixed. About 100 runs a day.
            </Box>
            <Box title="Me, rarely" className="bg-pig/25">
              <code className="rounded bg-chalk px-1">mochi tell</code>: a line on the pig at my desk, on my phone when
              I&apos;ve left. Questions come with buttons. Messages to people come with Send it / Deny.
            </Box>
            <Box title="Later" className="bg-grass/20">
              <code className="rounded bg-chalk px-1">mochi at &quot;Wed 10:00&quot;</code>: it sets its own
              reminder and comes back to the matter with the whole thread.
            </Box>
          </div>

          {/* The loops */}
          <div className="mt-6 grid gap-4 border-t-2 border-dashed border-ink/30 pt-6 md:grid-cols-2">
            <div className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-sky font-display font-extrabold">↺</span>
              <p className="text-sm leading-6">
                <strong className="font-display text-base">The second look.</strong> Every &ldquo;done&rdquo; is
                checked by a fresh model against the real world: the sent folder, the calendar, the file. Gaps come back
                as a new event in the same conversation.
              </p>
            </div>
            <div className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-pig font-display font-extrabold">☾</span>
              <p className="text-sm leading-6">
                <strong className="font-display text-base">The Dream.</strong> At 03:30 one long run rereads the whole
                day, my corrections first, and edits the brief, the documents about me, its routines, its senses and its
                own code.
              </p>
            </div>
          </div>
          <figcaption className="mt-6 text-sm text-slate">
            The home server leads; a cloud copy with a live database replica takes over within a minute if home goes
            dark. A small lease file in cloud storage keeps the two from both leading.
          </figcaption>
        </figure>

        {/* A sense, a run */}
        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold">A sense is seven lines</h3>
            <p className="mt-2 leading-7 text-slate">
              Each sense runs every N seconds (the number is in its file name) and prints <code>id&lt;TAB&gt;text</code>.
              A line with an id it hasn&apos;t seen before becomes an event. This is the whole sense for call recordings:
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
              <a href="https://github.com/nuxdie/mochi2/tree/main/watch" className="font-semibold text-skydeep underline underline-offset-4">
                watch/calls.600
              </a>{" "}
              and its siblings on GitHub.
            </p>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold">A run talks back in a few verbs</h3>
            <p className="mt-2 leading-7 text-slate">
              Everything else is the agent using a shell. These are the verbs the brain adds:
            </p>
            <pre className="mt-4 overflow-x-auto rounded-[18px] border-2 border-ink bg-ink p-5 text-[13px] leading-6 text-chalk">
{`mochi tell "Booked the repair: Wed 13:00, the bike shop."
mochi tell --options "Yes|Not now" "Book the earlier slot?"
mochi at "Wed 10:00" "Repair: has the GPS pin moved?"
mochi recall "what size helmet did I order"
mochi remember "He prefers afternoon slots."
mochi routine add "30 9 * * *" "Morning note: ..."
mochi second - <<'EOF'   # a fresh model looks for
  About to cancel X because Y.  # the reason not to
EOF
mochi-tg send CHAT "..."   # waits for my tap`}
            </pre>
          </div>
        </div>
      </section>

      {/* One event, start to finish */}
      <section className="bg-ink text-chalk">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
          <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-pig">One event, start to finish</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-[-0.025em] md:text-5xl">
            A recruiter asks for my CV. Then the mail bounces.
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              ["13:00", "Noticed", "The 13:00 inbox sweep finds a recruiter's LinkedIn request for an up-to-date CV."],
              ["13:04", "Done, it said", "It tailors the CV to the role, writes a short honest note and sends it to the first address it tried. Ends: STATE: done."],
              ["13:08", "Checked", "The second look opens the inbox: the mail bounced four seconds after sending. \"The claim that he got the CV is wrong.\""],
              ["13:09", "Fixed", "Back in the same conversation: it finds the right address, resends, checks there's no bounce, archives the failure."],
              ["13:12", "Recorded", "It updates the job tracker and the open-loops document: a reply from this recruiter means one line to me."],
              ["Meanwhile", "Nothing", "I was preparing for a call. I didn't hear about any of it, and didn't need to."],
            ].map(([t, title, note], i) => (
              <li key={t} className="relative border-l-2 border-sky/60 pl-6">
                <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-[4px] border-2 border-ink bg-sky" aria-hidden="true" />
                <p className="text-sm font-semibold text-sky">
                  {i + 1}. {t}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-chalk/75">{note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Parts */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <H2 id="parts" kicker="The parts">Small pieces, each boring on its own</H2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
          None of these is clever. Together they make something that feels like a person who knows my life.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {parts.map((p) => (
            <article key={p.name} className={`flex flex-col rounded-[24px] border-2 border-ink bg-white p-6 ${p.wide ? "md:col-span-2 lg:col-span-3" : ""}`}>
              <p className="font-mono text-xs font-semibold text-pigdeep">{p.file}</p>
              <h3 className="mt-1 font-display text-2xl font-bold">{p.name}</h3>
              <p className="mt-3 flex-1 leading-7 text-slate">{p.note}</p>
              {p.href ? (
                <a href={p.href} className="mt-5 font-semibold text-skydeep underline decoration-2 underline-offset-4 hover:text-ink">
                  On GitHub
                </a>
              ) : (
                <p className="mt-5 text-sm font-semibold text-slate">Not public: wired to my accounts</p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* How I operate it */}
      <section className="border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
          <H2 kicker="Day to day">How I operate it</H2>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate">
            I talk to it wherever I am, in whatever language I&apos;m thinking in. I tap Send on messages to people.
            I say &ldquo;no, not like that&rdquo; when it&apos;s wrong. That&apos;s it.
          </p>

          {/* The window, mocked from the real one (no real conversations shown). */}
          <figure className="mt-12">
            <div className="overflow-hidden rounded-[20px] border-2 border-ink bg-chalk shadow-[8px_8px_0_#14202B]">
              <div className="flex items-center gap-2 border-b-2 border-ink bg-white px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-pigdeep" />
                <span className="h-3 w-3 rounded-full bg-sky" />
                <span className="h-3 w-3 rounded-full bg-grass" />
                <span className="ml-3 font-display text-sm font-bold">Mochi</span>
              </div>
              <div className="grid md:grid-cols-[17rem_1fr]">
                <aside className="border-b-2 border-ink/10 bg-white p-3 text-sm md:border-b-0 md:border-r-2">
                  <p className="px-2 pt-1 text-xs font-bold uppercase tracking-wider text-pigdeep">Needs you</p>
                  <div className="mt-1 rounded-lg bg-sky/30 px-2 py-2">
                    <p className="font-semibold">Marktplaats: the lamp</p>
                    <p className="truncate text-slate">Send this to the seller?</p>
                  </div>
                  <p className="mt-3 px-2 text-xs font-bold uppercase tracking-wider text-slate">Working</p>
                  <div className="px-2 py-2">
                    <p className="font-semibold">Repair booking</p>
                    <p className="truncate text-slate">Moving it to Wednesday 13:00…</p>
                  </div>
                  <p className="mt-3 px-2 text-xs font-bold uppercase tracking-wider text-slate">Today</p>
                  {[
                    ["Three calls today", "The one-page prep is attached."],
                    ["Recruiter: CV", "Sent; the first address bounced."],
                    ["Kitchen clock", "Fixed on both clocks."],
                  ].map(([a, b]) => (
                    <div key={a} className="px-2 py-2">
                      <p className="font-semibold">{a}</p>
                      <p className="truncate text-slate">{b}</p>
                    </div>
                  ))}
                  <p className="mt-3 px-2 text-xs font-bold uppercase tracking-wider text-slate">Mochi returns to</p>
                  <div className="px-2 py-2 text-slate">
                    <p><span className="font-semibold text-ink">Wed</span> Repair: has the pin moved?</p>
                    <p><span className="font-semibold text-ink">Mon</span> Helmet: delivered?</p>
                  </div>
                </aside>
                <div className="space-y-4 p-5">
                  <div className="ml-auto w-fit max-w-[85%] rounded-[12px] bg-sky/40 px-4 py-2">
                    is the lamp still for sale? i could pick it up tomorrow
                  </div>
                  <div className="max-w-[90%] space-y-3">
                    <p className="leading-7">
                      The seller answered 4 minutes ago: still available, €15, pick-up in Oost after 18:00. Here&apos;s a
                      reply. Tomorrow 18:30 is free on your calendar.
                    </p>
                    <div className="rounded-[14px] border-2 border-dashed border-pigdeep bg-white p-4">
                      <p className="text-sm font-bold">
                        <span className="mr-2 rounded bg-[#ec8d00] px-1.5 py-0.5 text-xs text-white">Marktplaats</span>
                        To the seller
                      </p>
                      <p className="mt-2 border-l-4 border-pig pl-3 leading-7">
                        Great! Tomorrow 18:30 works for me. Could you send the address?
                      </p>
                      <div className="mt-4 flex gap-3">
                        <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-white">Send it</span>
                        <span className="rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold">Deny</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-end gap-3 rounded-[12px] border-2 border-ink/20 bg-white px-3 py-2 text-slate">
                    <span className="flex-1">Write to Mochi…</span>
                    <span className="rounded-lg bg-ink px-3 py-1 text-sm font-bold text-white">↑</span>
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="mt-5 text-sm text-slate">
              The desktop window, redrawn with a made-up conversation. The phone app shows the same list; the same
              Send it / Deny is also on the notification and in a bubble over the pig.
            </figcaption>
          </figure>

          <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["Talk anywhere", "Right-click the pig for a one-line box. Or the window, the phone app, Telegram, or the clock in the kitchen. Voice notes and photos work too."],
              ["Tap, don't approve", "A message to a person shows up with the exact words and two buttons. A real decision shows up with three options at most. Everything else is just done."],
              ["Say \"always…\"", "\"From now on, put the address in every appointment.\" It writes the rule down in that same run and does it from then on."],
              ["Correct it once", "Every correction becomes a dated line in my preferences, with the case that caused it. The nightly Dream makes sure it sticks."],
            ].map(([t, n]) => (
              <div key={t} className="border-l-4 border-pig pl-5">
                <h3 className="font-display text-xl font-bold">{t}</h3>
                <p className="mt-2 leading-7 text-slate">{n}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* A day */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <H2 kicker="Tuesday 8 December">A real day</H2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">
          I had three calls. Here&apos;s what Mochi did around them, from its journal.
        </p>
        <ol className="mt-10 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
          {day.map((d) => (
            <li key={d.t} className="grid gap-1 py-5 sm:grid-cols-[6rem_14rem_1fr] sm:gap-6">
              <span className="font-mono text-lg font-bold text-skydeep">{d.t}</span>
              <span className="font-display text-lg font-bold">{d.what}</span>
              <span className="leading-7 text-slate">{d.note}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Numbers */}
      <section className="border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
          <H2 kicker="Usage, two weeks">What the numbers say</H2>

          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            <figure>
              <h3 className="font-display text-xl font-bold">When it works</h3>
              <p className="mt-1 text-sm text-slate">Runs started per hour of the day, 1,418 in total.</p>
              <div className="mt-6 flex h-48 items-end gap-[3px]" role="img" aria-label="Runs by hour: busiest 10:00 to 13:00, a quiet floor all night">
                {hourly.map((n, h) => (
                  <div key={h} className="group relative flex h-full flex-1 flex-col justify-end">
                    <div
                      className={`rounded-t-[3px] border-2 border-b-0 border-ink ${h >= 9 && h <= 22 ? "bg-sky" : "bg-ink/70"}`}
                      style={{ height: `${(n / maxHour) * 100}%` }}
                      title={`${String(h).padStart(2, "0")}:00 · ${n} runs`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-1 flex justify-between border-t-2 border-ink pt-1 font-mono text-xs text-slate">
                <span>00</span>
                <span>06</span>
                <span>12</span>
                <span>18</span>
                <span>23</span>
              </div>
              <figcaption className="mt-3 text-sm leading-6 text-slate">
                It follows my day. The dark bars are night work: the Dream, batch jobs, mail from other time zones.
              </figcaption>
            </figure>

            <figure>
              <h3 className="font-display text-xl font-bold">What woke it</h3>
              <p className="mt-1 text-sm text-slate">1,653 events, not counting its own checks.</p>
              <ul className="mt-6 space-y-2.5">
                {woke.map((w) => (
                  <li key={w.what} className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-sm">
                    <span className="font-semibold">{w.what}</span>
                    <span className="font-mono text-slate">{w.n}</span>
                    <span className="col-span-2 mt-1 h-3 rounded-full border-2 border-ink bg-chalk">
                      <span className={`block h-full rounded-full ${w.color}`} style={{ width: `${(w.n / maxWoke) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
              <figcaption className="mt-3 text-sm leading-6 text-slate">
                I start only one event in six. Its own reminders and routines are almost another quarter.
              </figcaption>
            </figure>
          </div>

          <div className="mt-16 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <figure>
              <h3 className="font-display text-xl font-bold">Who did the work</h3>
              <p className="mt-1 text-sm text-slate">Working runs by model, plus 549 second looks (85% by Claude Opus).</p>
              <div className="mt-6 flex h-10 overflow-hidden rounded-[10px] border-2 border-ink" role="img" aria-label="Runs by model">
                {models.map((m, i) => (
                  <div
                    key={m.who}
                    className={["bg-pig", "bg-sky", "bg-grass", "bg-slate"][i] + (i ? " border-l-2 border-ink" : "")}
                    style={{ width: `${(m.n / totalRuns) * 100}%` }}
                    title={`${m.who}: ${m.n}`}
                  />
                ))}
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {models.map((m, i) => (
                  <li key={m.who} className="flex gap-3 text-sm">
                    <span className={`mt-1 h-3 w-3 shrink-0 rounded-[3px] border-2 border-ink ${["bg-pig", "bg-sky", "bg-grass", "bg-slate"][i]}`} />
                    <span>
                      <strong>{m.who}</strong> {m.n} · <span className="text-slate">{m.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </figure>
            <figure className="rounded-[24px] border-2 border-ink bg-chalk p-6">
              <h3 className="font-display text-xl font-bold">How often it was wrong</h3>
              <p className="mt-4 font-display text-6xl font-extrabold tracking-[-0.03em]">9.5%</p>
              <p className="mt-2 leading-7 text-slate">
                of finished jobs were sent back by the second look (51 of 536). Most for a detail; the rest fixed
                within minutes. That&apos;s the price of no approval gates, and it&apos;s cheaper than the gates were.
              </p>
            </figure>
          </div>
        </div>
      </section>

      {/* Guards */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <H2 id="guards" kicker="Controls and guards">What it may do, and what stays mine</H2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate">
          It has my full access. The guards aren&apos;t permissions in code; most are lines in its brief, written the day
          something went wrong. The two that matter most are also enforced by its tools.
        </p>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {[
            ["Does it alone", guards.alone, "bg-grass/20", "bg-grass"],
            ["Waits for my tap", guards.tap, "bg-pig/25", "bg-pigdeep"],
            ["Never", guards.never, "bg-white", "bg-ink"],
          ].map(([title, items, bg, dot]) => (
            <div key={title} className={`rounded-[24px] border-2 border-ink p-6 ${bg}`}>
              <h3 className="font-display text-2xl font-bold">{title}</h3>
              <ul className="mt-5 space-y-3">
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

        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {[
            ["Kill switch", "mochi mode dark stops everything outgoing and holds what it would say."],
            ["Bad code", "Never starts if it doesn't compile; rolled back after three crashes."],
            ["Lost data", "Database dumped hourly; nightly encrypted backups in three places."],
            ["Lost home", "The cloud copy leads within a minute, with the same database."],
          ].map(([t, n]) => (
            <div key={t} className="rounded-[18px] border-2 border-ink bg-white p-4">
              <p className="font-display font-bold">{t}</p>
              <p className="mt-1 text-sm leading-6 text-slate">{n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tradeoffs */}
      <section className="bg-ink text-chalk">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
          <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-pig">Tradeoffs</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-[-0.025em] md:text-5xl">
            What two months of living with it taught me
          </h2>
          <div className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
            {tradeoffs.map((t) => (
              <div key={t.title}>
                <h3 className="font-display text-2xl font-bold">{t.title}</h3>
                <p className="mt-3 leading-7 text-chalk/75">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Your own */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <H2 id="yours" kicker="Your own pig">How you can have one</H2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate">
          It isn&apos;t an app you install. It&apos;s a pattern: an always-on machine, an agent you already pay for, and a
          brief about you. The code is there to copy. What makes it yours is the brief and the two weeks of correcting it.
        </p>
        <ol className="mt-12 grid gap-8 md:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="grid h-10 w-10 place-items-center rounded-[10px] border-2 border-ink bg-pig font-display text-lg font-extrabold">
                {i + 1}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate">{s.note}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            ["A freelancer or founder", "Inbox zero without opening the inbox. Client mail answered, invoices filed, calls booked and prepped, follow-ups that never slip."],
            ["Someone job hunting", "Tailored applications, honest screener answers, scheduling, a prep the evening before, polite feedback requests after every no."],
            ["A busy household", "Bills and portals read, appointments on the calendar with the address, the house's gadgets watched, second-hand shopping handled up to the tap."],
          ].map(([t, n]) => (
            <div key={t} className="rounded-[24px] border-2 border-ink bg-white p-6">
              <h3 className="font-display text-xl font-bold">{t}</h3>
              <p className="mt-2 leading-7 text-slate">{n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sessions */}
      <section className="border-y-2 border-ink bg-sky">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
          <h2 className="max-w-3xl font-display text-4xl font-extrabold tracking-[-0.025em] md:text-5xl">
            Want one, and don&apos;t know where to start?
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-8">
            Book a session with me. I&apos;ll answer your questions, show you mine running, and set yours up with you.
          </p>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col rounded-[24px] border-2 border-ink bg-white p-7 shadow-[6px_6px_0_#14202B]">
              <p className="font-display text-sm font-bold">Start here</p>
              <h3 className="mt-2 font-display text-2xl font-bold">Ask me anything</h3>
              <p className="mt-1 font-display text-lg font-bold">€150 · one hour, online</p>
              <ul className="mt-5 flex-1 space-y-2 text-ink/80">
                {[
                  "A live tour of my Mochi: the brief, the senses, a run from start to finish",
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
                  "Mail and calendar wired up, plus one chat app with Send / Deny",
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
          <a
            href={sessionMail}
            className="mt-10 inline-block rounded-xl border-2 border-ink bg-ink px-7 py-4 font-display text-lg font-bold text-white shadow-[4px_4px_0_#F29BB0] transition-transform hover:-translate-y-0.5"
          >
            Book a session
          </a>
          <p className="mt-4 max-w-2xl leading-7">
            Write two lines: what you&apos;d want it to take off your plate, and what you have. You&apos;ll get a few
            slots from my calendar; Mochi arranges it, I show up. Paid in advance once we&apos;ve picked a time. In
            English or Russian.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-6 py-24 md:px-10">
        <H2 id="faq" kicker="Questions people ask">FAQ</H2>
        <div className="mt-10 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
          {faq.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-xl font-bold">
                {f.q}
                <span className="mt-0.5 shrink-0 font-display text-2xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-3xl leading-7 text-slate">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t-2 border-ink bg-pig/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-6 py-16 md:px-10">
          <div className="flex items-center gap-5">
            <Pig size={64} />
            <div>
              <p className="font-display text-2xl font-extrabold">Everyone needs their own pig.</p>
              <p className="mt-1 text-slate">
                <a href="https://github.com/nuxdie/mochi2" className="font-semibold underline underline-offset-4 hover:text-ink">
                  The code
                </a>{" "}
                ·{" "}
                <a href={sessionMail} className="font-semibold underline underline-offset-4 hover:text-ink">
                  A session with me
                </a>{" "}
                ·{" "}
                <a href="/" className="font-semibold underline underline-offset-4 hover:text-ink">
                  About me
                </a>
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
