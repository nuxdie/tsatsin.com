// Three loops as they ran, from the events, runs and journal tables and the runs' own transcripts.
// Times are the real ones. Other people's names, addresses and ids are changed or left out.

export const NODES = {
  sense: "A sense notices",
  event: "A row in Postgres",
  run: "A run starts",
  hands: "It uses its hands",
  me: "It reaches me",
  check: "The second look",
  later: "A note to itself",
};

export const loops = [
  {
    id: "seller",
    tab: "A stranger writes on Marktplaats",
    day: "Monday 7 December",
    mine: "My part: one word, at 10:19.",
    steps: [
      {
        t: "08:48:31", scene: "mail", node: "sense", title: "A seller answers. I'm asleep.",
        note: "The Marktplaats sense polls every five seconds and prints one line per new message. A new line is an event.",
        show: [
          { kind: "chat", who: "Sanne", via: "Marktplaats", text: "Hoi Artem, kan je hem vanavond om 20:30 ophalen?" },
          { kind: "row", cols: ["08:48:31", "marktplaats", "Sanne wrote about “Gratis af te halen – draadloze steelstofzuiger”"] },
        ],
      },
      {
        t: "08:49:16", scene: "read", node: "run", title: "45 seconds later, a run is reading.",
        note: "A real agent session with a shell. First it opens the sources: the chat, the ad, both calendars, where I am.",
        show: [
          { kind: "term", lines: [
            ["08:49:23", "Read the chat and the notes on this ad", "mochi-marktplaats read CHAT"],
            ["08:49:26", "Read the ad's location and today's calendars", "mochi-marktplaats ad AD; mochi-calendar agenda --days 1; mochi-phone where"],
          ] },
        ],
      },
      {
        t: "08:49:44", scene: "ask", node: "me", title: "It may not message a person. It asks.",
        note: "The exact words go to my phone with two buttons. The tool waits eight minutes; without a tap nothing is sent.",
        show: [
          { kind: "term", lines: [["08:49:44", "Put the reply on his phone for his tap", "mochi-marktplaats send CHAT - --why \"Sanne offers the free stick vacuum tonight 20:30; your evening is free.\""]] },
          { kind: "ask", to: "Sanne", via: "Marktplaats", text: "Hoi Sanne, ja, vanavond om 20:30 is prima. Wat is het adres? Groet, Artem", state: "open" },
        ],
      },
      {
        t: "08:58:04", scene: "plan", node: "later", title: "No tap. It doesn't nag; it comes back after I'm up.",
        note: "The question lapsed unsent. I've told it I'm not up before 9:30, so it writes itself a reminder for 09:50.",
        show: [
          { kind: "ask", to: "Sanne", via: "Marktplaats", text: "Hoi Sanne, ja, vanavond om 20:30 is prima. Wat is het adres? Groet, Artem", state: "lapsed" },
          { kind: "term", lines: [["08:58:04", "Drop the evening look and set the 09:50 re-ask", "mochi at \"today 09:50\" \"Vacuum pickup: put the reply to Sanne on his phone again\""]] },
        ],
      },
      {
        t: "09:58:13", scene: "ask", node: "me", title: "One line, when I'm awake.",
        note: "The 09:50 reminder fired, a run reread the chat and where I was, and put the reply up again with one line of context.",
        show: [
          { kind: "tell", text: "Sanne can give you the free stick vacuum **tonight at 20:30** (Marktplaats). Your evening is free; the reply “ja, 20:30 is prima, wat is het adres?” waits for your word." },
        ],
      },
      {
        t: "10:19:29", scene: "mail", node: "hands", title: "I say “Yes”. Ten seconds later it's sent.",
        note: "My word in the phone app is an event too. The reply goes out through Marktplaats's own chat at 10:19:39.",
        show: [
          { kind: "mine", via: "phone app", text: "Yes" },
          { kind: "ask", to: "Sanne", via: "Marktplaats", text: "Hoi Sanne, ja, vanavond om 20:30 is prima. Wat is het adres? Groet, Artem", state: "sent", at: "10:19" },
        ],
      },
      {
        t: "13:09:23", scene: "plan", node: "hands", title: "She sends the address. It's on my calendar before I look.",
        note: "Her answer at 13:07 woke a run at 13:08:17. It added the pickup with the address and told me once.",
        show: [
          { kind: "chat", who: "Sanne", via: "Marktplaats", text: "Kattenburgerkade 12" },
          { kind: "term", lines: [["13:09:11", "Add the pickup to his calendar and read it back", "mochi-calendar add \"Pick up stick vacuum (Sanne, free)\" --start \"today 20:30\" --for 20m --where \"Kattenburgerkade 12\""]] },
          { kind: "tell", text: "Sanne's address: **Kattenburgerkade 12**, tonight 20:30 (on your calendar). About 20 minutes on foot, 7 by bike." },
        ],
      },
      {
        t: "13:10:05", scene: "check", node: "check", title: "A fresh model checks the claim against the world.",
        note: "Every “done” gets a second look by a model that didn't do the work: the chat itself, the calendar itself.",
        show: [
          { kind: "verdict", by: "Claude Opus, 36 seconds", text: "I checked each claim against the source itself, and they all hold. Marktplaats chat: the reply went out at 10:19, after his “Yes” in the app at 10:19. She answered at 13:07 with the address…", ok: true },
        ],
      },
    ],
  },
  {
    id: "bounce",
    tab: "It says done. The mail had bounced.",
    day: "Tuesday 8 December",
    mine: "My part: none. I was preparing for a call.",
    steps: [
      {
        t: "13:00:00", scene: "plan", node: "sense", title: "Nothing woke it. Its own timer did.",
        note: "Four times a day a routine gives it a turn of its own: sweep both inboxes, look at what's open.",
        show: [
          { kind: "row", cols: ["13:00:00", "routine", "0 10,13,16,19 * * * · Nothing woke you: this is your own turn. First, both inboxes…"] },
        ],
      },
      {
        t: "13:04:45", scene: "mail", node: "hands", title: "A recruiter asked for a current CV. It sends one.",
        note: "It tailors the CV to the role, writes a short honest note and mails it from my address. Mail to recruiters goes without asking.",
        show: [
          { kind: "did", head: "Sent from my address at 13:04:45", items: ["The CV, tailored to the role, attached", "An honest line on what I can and can't do in Dutch", "Open to English-speaking AI and product roles too"] },
        ],
      },
      {
        t: "13:05:49", scene: "read", node: "run", title: "“STATE: done.” Except it isn't.",
        note: "Four seconds after sending, Google rejected the address. The run never saw it and ended with its claim.",
        show: [
          { kind: "row", cols: ["13:04:49", "mail", "Delivery Status Notification (Failure): 550 5.1.1 account does not exist"], bad: true },
          { kind: "term", lines: [["13:05:49", "The run ends", "STATE: done"]] },
        ],
      },
      {
        t: "13:08:58", scene: "check", node: "check", title: "The second look opens the sent folder.",
        note: "A different model, fresh eyes, told to check the claim and not to take the run's word for it.",
        show: [
          { kind: "verdict", by: "Claude Opus, 3 min 9 s", text: "The routine's claim that [the recruiter] got the CV is wrong: the mail bounced. Google rejected the address with “550 5.1.1 account does not exist”. The rejection came back at 13:04:49, four seconds after sending.", ok: false },
        ],
      },
      {
        t: "13:08:58", scene: "read", node: "event", title: "The verdict comes back as an event.",
        note: "Same conversation, same thread of context. Gaps are just another thing that happened.",
        show: [
          { kind: "row", cols: ["13:08:58", "checker", "The second pass found gaps in what you called done: the mail bounced…"] },
        ],
      },
      {
        t: "13:12:02", scene: "mail", node: "hands", title: "Right address, resent, no bounce, tracker updated.",
        note: "It found the address that exists, sent the same mail at 13:09, waited to see nothing came back, and filed the failure.",
        show: [
          { kind: "did", head: "The same run's own account, 13:08:58 → 13:12:02", items: ["13:09 · the bounce read and archived, the mail resent to the address that exists", "13:11 · the live mailbox checked: no bounce this time", "13:12 · the job tracker and the open-loops document updated"] },
          { kind: "term", lines: [["13:12:02", "The run ends", "STATE: done"]] },
        ],
      },
    ],
  },
  {
    id: "repair",
    tab: "The bike shop wants a visit",
    day: "Tuesday 8 December",
    mine: "My part: five words.",
    steps: [
      {
        t: "10:56:57", scene: "mail", node: "sense", title: "A mail from the bike shop.",
        note: "The mail sense runs every minute. Machine mail wakes nobody; this one is a reply in a thread Mochi itself wrote in.",
        show: [
          { kind: "did", head: "The shop's mail, in short", items: ["The remote reset of the tracker didn't work", "The bike needs an appointment at the workshop", "They replace the GPS free of charge"] },
          { kind: "row", cols: ["10:56:57", "mail", "Re: Confirmation Repair appointment (machine mail, let through: in a thread we wrote in)"] },
        ],
      },
      {
        t: "10:57:42", scene: "plan", node: "run", title: "It walks the booking form up to Confirm, and stops.",
        note: "Background work runs on a cheaper model. It read the terms: €50 if I don't show. A booking that can cost money is mine to pick.",
        show: [
          { kind: "did", head: "What that run did, 10:57:42 → 11:01:40", items: ["Read the mail and the thread before it", "Walked the shop's booking form as far as Confirm, to see it works", "Read the no-show terms", "Laid the open slots over both calendars"] },
        ],
      },
      {
        t: "11:00:49", scene: "ask", node: "me", title: "One question, three buttons.",
        note: "Today's slots clash with my calls, so it offers the nearest afternoons. “Not now” is always there.",
        show: [
          { kind: "tell", text: "The bike needs an appointment for a free GPS replacement. Not booked yet because they charge a €50 no-show fee. Today's open slots clash with your calls. Book one of these for you?", options: ["Book Wed 15:20", "Book Thu 15:00", "Not now"] },
        ],
      },
      {
        t: "12:27:44", scene: "read", node: "event", title: "I type five words into the pig.",
        note: "My words always go to the strongest model, in the same conversation, with the whole thread.",
        show: [
          { kind: "mine", via: "the pig's ask box", text: "why not wed 1300?" },
          { kind: "row", cols: ["12:27:44", "pig", "why not wed 1300?"] },
        ],
      },
      {
        t: "12:29:14", scene: "plan", node: "hands", title: "Two minutes: booked, on the calendar, thread archived.",
        note: "Its own browser fills the shop's form; then the calendar, the inbox, and a reminder to itself for the day after.",
        show: [
          { kind: "term", lines: [
            ["12:27:55", "Check Wednesday's calendar and his phone number on file", "mochi-calendar agenda --days 2"],
            ["12:28:00", "Open the booking page, pick Repair, the workshop, Wed 13:00", "browser: fill → fill → click"],
            ["12:29:06", "Wait for the confirmation", "“Thank you for your reservation”"],
            ["12:29:14", "Add the repair visit to his calendar", "mochi-calendar add \"GPS replacement\" --start \"2026-12-09 13:00\" --for 30m --where \"…\""],
            ["12:29:25", "Archive the thread, reset the follow-up", "mochi-mail archive thread:…; mochi at \"2026-12-10 10:00\" \"Bike GPS: did the swap make the tracker move?\""],
          ] },
        ],
      },
      {
        t: "12:29:45", scene: "mail", node: "me", title: "The answer, first word first.",
        note: "No “I'm on it”, no status updates. What I need to bring and the deadline to cancel are in it.",
        show: [
          { kind: "tell", text: "No good reason, so it's booked: **Wed 9 Dec, 13:00–13:30**. They're replacing the GPS for free. It's on your calendar with the address. Bring the bike and your ID. If you need to cancel, do it before Tue 13:00 or they charge €50." },
        ],
      },
      {
        t: "12:31:34", scene: "check", node: "check", title: "The second look finds the shop's own confirmation.",
        note: "It opened the booking site and the mailbox itself.",
        show: [
          { kind: "verdict", by: "Claude Opus, 1 min 49 s", text: "I checked the booking against the real world, and it holds. The booking site's own page showed “Thank you for your reservation” for Wed 9 December at 13:00. The shop's confirmation mail came at 12:29…", ok: true },
        ],
      },
      {
        t: "Thu 10:00", scene: "plan", node: "later", title: "And it will look again on Thursday.",
        note: "The fix isn't done until the tracker moves. That's on its list, not mine.",
        show: [
          { kind: "wake", when: "Thu 10 Dec, 10:00", line: "Bike GPS: did the swap make the tracker move?" },
        ],
      },
    ],
  },
];
