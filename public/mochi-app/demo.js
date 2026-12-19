/* The phone and desktop demos, with a stand-in for the Android app around it and a
   recording in place of the brain. The conversations are real ones from early December 2026; other people's names
   and addresses are changed, and waits that took hours take seconds. Nothing here talks to anything. */
// Keep the clock and the conversations on this page only. Each view has its own
// navigation and drafts. Opening /mochi-app/ directly still works on its own.
function makeRecording(poke) {
  // The recording's clock: Tuesday 8 December 2026, 16:20, running on from when the page opens.
  var Real = Date, off = new Real(2026, 11, 8, 16, 20, 0).getTime() - Real.now();
  function D(a, b, c, d, e, f, g) {
    if (!(this instanceof D)) return new Real(Real.now() + off).toString();
    var n = arguments.length;
    return n == 0 ? new Real(Real.now() + off) : n == 1 ? new Real(a) : new Real(a, b, c === undefined ? 1 : c, d || 0, e || 0, f || 0, g || 0);
  }
  D.prototype = Real.prototype; D.now = function () { return Real.now() + off; }; D.parse = Real.parse; D.UTC = Real.UTC;

  function two(n) { return ("0" + n).slice(-2); }
  function stamp(d) { d = d || new D(); return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()); }
  function hm(d) { d = d || new D(); return two(d.getHours()) + ":" + two(d.getMinutes()); }
  function later(sec) { return D.now() + sec * 1000; }
  var seq = 500;
  function msg(author, at, text, more) {
    var m = {id: author == "Mochi" ? "s" + (++seq) : "e" + (++seq), at: at, author: author, text: text, state: author == "Mochi" ? "sent" : "done",
             attachment: null, file: null, question: null, options: null, "new": false, model: null, parts: null};
    if (author != "Mochi") m.tap = false;
    for (var k in more || {}) m[k] = more[k];
    return m;
  }

  var VACUUM = "Hoi Sanne, ja, vanavond om 20:30 is prima. Wat is het adres? Groet, Artem";
  function vacuumCard(state) {
    var c = {kind: "message", dir: "out", lead: "To", who: "Sanne", more: "", about: "Gratis af te halen – draadloze steelstofzuiger", tip: "",
             via: "Marktplaats", app: "marktplaats", text: VACUUM,
             note: "Sanne offers the free stick vacuum tonight 20:30; your evening is free. Once she gives the address it goes on your calendar."};
    for (var k in state) c[k] = state[k];
    return c;
  }

  var INBOX = "Four mails were in your inbox. Two are filed now and two are there on purpose.\n\n"
    + "- **Filed just now:** the dentist's \"book before the year ends\" promo (your check-up is already on the calendar) and LinkedIn's weekly recap. Both came after the 13:00 sweep, and the next sweep runs at 16:00.\n"
    + "- **Left for you: a coding test reminder.** That test forbids AI, so it stays in your inbox as your way in if you ever want to take it.\n"
    + "- **Left for you: a take-home assignment** (sent at 04:49). I held it until your afternoon was clear. The first answer is due Wed–Thu.";
  var TUYA = "Tuya is working again, and the cause of the repeats is fixed: Home Assistant was 18 months old (2025.5.3), and its Tuya library had a bug.\n\n"
    + "- **Why it kept breaking:** every two hours the library renews its live connection to Tuya's cloud. When the cloud answered \"rate limited\" (`API_QPS_LIMIT_OR_DEGRADE`), the library's update thread died for good. States then froze and commands later failed with \"sign invalid\" until someone reloaded the integration. That is what made the sunrise automations fail on 30 Nov.\n"
    + "- **Fix:** I upgraded Home Assistant to 2026.11.3, whose Tuya library retries instead of dying. All entities and automations came through, and both vacuums show docked.";
  var WED13 = "No good reason, so it's booked: **Wed 9 Dec, 13:00–13:30** at the bike shop. They're replacing the GPS for free. The booking page showed \"Thank you for your reservation\". It's on your calendar with the address.\n\n"
    + "Bring the bike and your ID. If you need to cancel, do it before Tue 13:00 or they charge €50.";
  var RECORDING = "This is a recording running in your browser, so nothing was read or done for that.\n\n"
    + "On Artem's machines this is where a run starts: it opens the source (the mail, the portal, the calendar), does the job, and answers with the result. Try the taps in **Needs you**, or one of the recorded asks under the phone.";

  var T = {
    11: {title: "Gratis steelstofzuiger ophalen bij Sanne", working: null, back: null, messages: [
      msg("Mochi", "2026-12-08 16:18:44", "> " + VACUUM + "\n\nTo Sanne (Gratis af te halen – draadloze steelstofzuiger).\n\nSend this to Sanne on Marktplaats?", {question: 101, options: "Send it|Deny", "new": true, parts: [{card: vacuumCard({state: "draft", until: "16:26"})}]})]},
    12: {title: "Bike GPS tracker appointment", working: null, back: null, messages: [
      msg("Mochi", "2026-12-08 11:00:49", "Bike GPS: the shop tried resetting the tracker remotely, which didn't fix it, so the bike needs an appointment at their workshop for a free GPS replacement (they confirmed no charge).\n\n"
        + "Not booked yet because they charge a €50 no-show fee if not cancelled 24 h ahead (and bring your ID in case they swap the bike). Today's open slots (13:40, 14:20, 14:40) clash with your calls. Nearest afternoon slots:\n"
        + "- **Wed 9 Dec 15:20** (13:00–15:20 and 16:00 also open)\n- **Thu 10 Dec 15:00** (after your 13:00–13:30 call; 15:40 and 16:00 also open)\n\nBook one of these slots for you?",
        {question: 102, options: "Book Wed 15:20|Book Thu 15:00|Not now", model: "gemini-4-neon-high"})]},
    13: {title: "Rework the Mochi page from the ground up", working: {since: "2026-12-08 16:02:52", model: "claude-fable-5-2"}, back: null, via: "pig", messages: [
      msg("pig", "2026-12-08 16:02:52", "all right. now i want you to look at this page and rework it completely. make the value prop immediate. show real app screenshots, real loops on the diagrams. real phone mocks and screenshots. make it look real. SHOW DONT TELL. more interactive more hands on.", {state: "taken"})]},
    14: {title: "Xbox gamepad in ICO", working: null, back: null, via: "pig", messages: [
      msg("pig", "2026-12-07 18:19:30", "why is my xbox gamepad isnt working in ico running now?"),
      msg("Mochi", "2026-12-07 18:26:50", "RPCS3 was still set to keyboard-only for player 1, from when I installed ICO on 1 Dec, so it never looked at the gamepad.\n\n"
        + "I switched player 1 to your Xbox pad with the standard layout (A = Cross, B = Circle, X = Square, Y = Triangle) and restarted ICO. The restart lost nothing: the game was at the title screen with no save yet.\n\n"
        + "The game's log shows the pad found and bound to player 1. I haven't seen a button press register, so the first press is the real test.\n\n"
        + "- **Keyboard no longer plays the game.** RPCS3 takes one input device per player; the old keyboard mapping is saved next to the config if you want it back.\n"
        + "- **Shadow of the Colossus gets the pad too**, since both games share this config.\n"
        + "- **A slowdown in the last few minutes was mine.** A hidden test copy of RPCS3 kept running beside your game at full CPU for about two minutes; it is stopped now.",
        {state: "result", "new": true, model: "claude-fable-5-2"})]},
    15: {title: "Free space on the Games disk", working: null, back: null, via: "pig", messages: [
      msg("pig", "2026-12-07 14:57:03", "you can remove baldurs gate 3 now. (save my savegames on nas as usual). also remove fear (w/ all expansions) and counterstrike 2"),
      msg("Mochi", "2026-12-07 15:00:47", "All three are off the desk, and the Games disk went from 4 to 227 GB free.\n\n"
        + "- **Saves on the NAS**, each file checked against the original before anything was deleted:\n"
        + "  - `Savefiles/Baldur's Gate 3/backup-2026-12-07`: 20 saves plus profile and settings.\n"
        + "  - `Savefiles/F.E.A.R/backup-2026-12-07`: 5 saves, plus the settings of both expansions.\n"
        + "  - `Savefiles/Counter-Strike 2/backup-2026-12-07`: settings only.\n"
        + "- **Removed:** Baldur's Gate 3 with its prefix, F.E.A.R. with Extraction Point and Perseus Mandate, and Counter-Strike 2. Their Lutris entries are gone too; the installers stay on the NAS.",
        {state: "result", model: "claude-fable-5-2"})]},
    16: {title: "Kitchen wall clock is back", working: null, back: null, messages: [
      msg("Mochi", "2026-12-06 01:41:09", "Kitchen clock is back since the replug at 01:33, with the same fixes as the corridor one: real clothing advice, weather that survives a failed fetch, and a watchdog that reconnects the Wi-Fi by itself.",
        {model: "claude-opus-5-5"})]},
    17: {title: "**Today, stops in a row.** Dry from noon, 8°.", working: null, back: null, messages: [
      msg("Mochi", "2026-12-03 09:34:20", "**Today, stops in a row.** Dry from noon, 8°.\n\n"
        + "- 12:00 E-bike pick-up at the bike shop. Bring your ID. Tram 1 is diverted today (goes round via Kinkerstraat): get off at Surinameplein, 12 min, then 5 min on foot back to the shop. Trams ran up to 10 min late this morning, so out of the door by 11:15.\n"
        + "- 13:00 Decathlon (pads + boots): bring ID, your order code and a bag.\n\n"
        + "Worth a minute: the NSA told US security systems to move to post-quantum crypto \"immediately\", citing what AI labs disclosed to it privately. Filippo Valsorda's reading: https://words.filippo.io/nsa-advisory/",
        {model: "claude-fable-5-2"})]},
    18: {title: "Welcome home 🐷", working: null, back: null, messages: [
      msg("Mochi", "2026-12-07 21:01:12", "Welcome home 🐷", {model: "claude-opus-5-5"})]},
    19: {title: "Tuya Home Assistant integration fix", working: null, back: null, via: "pig", messages: [
      msg("pig", "2026-12-01 17:21:06", "why is tuya - homeassistant integration broken again? fix"),
      msg("Mochi", "2026-12-01 17:31:32", TUYA, {state: "result", model: "claude-fable-5-2"})]}
  };
  var next = 30, hidden = {}, due = [];  // due: [when, fn]

  var AHEAD = [
    ["Today", [["16:30", "AI plan", "check the billing and what I run on after Friday"], ["17:00", "Partner Zoom", "has her link for tonight 20:30 come?"]]],
    ["Tomorrow", [["10:30", "Assignment", "has he picked the idea?"], ["12:30", "Picture job", "is it still running and on pace?"], ["13:30", "Founder call", "build Thursday's prep and send it before the evening"]]],
    ["This week", [["Thu 10:00", "Bike GPS", "did the swap make the tracker move?"], ["Thu 13:00", "Background runs", "how did Gemini's runs hold up?"]]],
    ["Later", [["Mon 14 Dec", "Helmet return", "has the parcel arrived?"], ["22 Dec", "Domain renewal", "did the payment go through?"], ["4 Jan", "Q4 VAT", "figures from the accounting sheet"]]]
  ];
  function ahead() {
    var spans = AHEAD.map(function (sp, i) {
      return {name: sp[0], items: sp[1].map(function (x, j) { return {id: "w" + i + j, name: x[1], line: x[2], when: x[0], full: (i == 0 ? "Tue 8 Dec, " : i == 1 ? "Wed 9 Dec, " : "") + x[0], conv: null}; })};
    });
    return {count: 22, next: spans[0].items[0], spans: spans};
  }

  var DOING = {
    13: ["Read how the phone app talks to the brain", "Pull three real loops from the database", "Extract the commands those runs executed", "Screenshot the real window", "Build the page and load it at phone width"],
    book: ["Check Wednesday's calendar", "Open the shop's booking page", "Fill the repair form", "Add the visit to the calendar"],
    inbox: ["Read both inboxes", "File the two that are done"],
    tuya: ["Read Home Assistant's log", "Find why the Tuya connection dies", "Back up the config and upgrade Home Assistant", "Check every entity and automation came through"],
    plain: ["Read what this is about"]
  };
  function doing(t) {
    if (!t.working) return null;
    var lines = DOING[t.working.lines] || DOING.plain;
    if (t.working.lines == 13) return lines[Math.floor((D.now() - startedAt) / 9000) % lines.length];
    var since = new D(t.working.since.replace(" ", "T")).getTime();
    return lines[Math.min(Math.floor((D.now() - since) / 1000 / (t.working.each || 3)), lines.length - 1)];
  }
  var startedAt = D.now();
  T[13].working.lines = 13;

  function words(m) {
    if (m.parts) return m.parts.map(function (p) { var c = p.card; return c ? (c.state == "done" ? "Sent to " : c.state == "off" ? "Not sent to " : "To ") + c.who + ": " + c.text : p.text; }).join("\n");
    return m.text;
  }
  function item(c) {
    var t = T[c], last = t.messages[t.messages.length - 1], q = null, news = 0, his = false, i;
    for (i = t.messages.length - 1; i >= 0; i--) if (t.messages[i].question) { q = t.messages[i]; break; }
    t.messages.forEach(function (m) { if (m["new"] && !m.question) news++; if (m.author != "Mochi") his = true; });
    var card = q && q.parts && q.parts.length == 1 && q.parts[0].card ? q.parts[0].card : null;
    var it = {conv: +c, title: t.title, preview: words(last).slice(0, 500), mine: last.author != "Mochi", his: his, "new": news,
              working: t.working ? {since: t.working.since, model: t.working.model} : null, attachment: last.attachment, file: last.file,
              question: q && {id: q.question, options: q.options, text: words(q).slice(-700), card: card}, updated: last.at,
              by: last.author != "Mochi" ? "him" : last.state == "result" ? "result" : "said", back: t.back};
    if (t.via) it.via = t.via;
    return it;
  }
  function listing(find) {
    var items = Object.keys(T).filter(function (c) { return !hidden[c]; }).map(item).sort(function (a, b) { return a.updated < b.updated ? 1 : -1; });
    if (find) {
      var found = [];
      items.forEach(function (it) {
        T[it.conv].messages.some(function (m) {
          var text = words(m), p = text.toLowerCase().indexOf(find.toLowerCase());
          if (p < 0) return false;
          it.hit = (p > 60 ? "… " : "") + text.slice(Math.max(0, p - 60), p + 240).split(/\s+/).join(" ");
          found.push(it);
          return true;
        });
      });
      return {groups: [{name: "Found", items: found}]};
    }
    function name(it) { return it.question ? "Needs you" : it.working ? "Working" : it["new"] ? "New" : "Earlier"; }
    var out = {groups: ["Needs you", "Working", "New", "Earlier"].map(function (g) { return {name: g, items: items.filter(function (it) { return name(it) == g; })}; }),
               ahead: ahead(), doing: {}};
    items.forEach(function (it) { if (it.working) out.doing[String(it.conv)] = doing(T[it.conv]); });
    return out;
  }
  function settle() {
    due = due.filter(function (d) { if (D.now() >= d[0]) { d[1](); return false; } return true; });
  }
  function finish(c, sec, text, more) {  // the run in this conversation ends with these words
    var run = T[c].working;
    due.push([later(sec), function () {
      var t = T[c]; if (!t || t.working !== run) return;
      t.working = null;
      var m = msg("Mochi", stamp(), text, {state: "result", "new": true, model: "claude-opus-5-5"});
      for (var k in more || {}) m[k] = more[k];
      if (more && more.back) { t.back = more.back; delete m.back; }
      t.messages.push(m);
      poke();
    }]);
  }
  function work(c, lines, each) { T[c].working = {since: stamp(), model: "claude-opus-5-5", lines: lines, each: each || 3}; }


  // The page itself was the job in conversation 13: it lands a little after the visitor arrives.
  finish(13, 48, "It's live: **tsatsin.com/mochi**. The phone on it runs this app on a recording of today, the loops are replayed from the database, and the window pictures are the real window.", {model: "claude-fable-5-2"});

  function answerTo(text, c) {
    var low = text.toLowerCase();
    if (c == 12 && /13|why not|wed/.test(low)) return ["book", 3, WED13, null, function () { T[12].messages.forEach(function (m) { m.question = null; }); }];
    if (/inbox|mail/.test(low)) return ["inbox", 3, INBOX, {back: {when: "Wed 9 Dec, 10:30", line: "Assignment: has he picked the idea?"}}];
    if (/tuya|home ?assistant/.test(low)) return ["tuya", 3, TUYA];
    return ["plain", 3, RECORDING];
  }
  function fake(path, m) {
    settle();
    if (path == "/pet-list") return listing(m.find);
    if (path == "/pet-mark") {
      if (m.as == "hidden") hidden[m.conv] = 1;
      Object.keys(T).forEach(function (c) { if (m.conv == null || m.conv == c) T[c].messages.forEach(function (x) { if (!x.question) x["new"] = false; }); });
      return listing(m.find);
    }
    if (path == "/pet-thread") {
      var t = T[m.conv];
      if (!t) return {error: "This conversation is no longer available."};
      var out = JSON.parse(JSON.stringify({conv: +m.conv, title: t.title, back: t.working ? null : t.back, messages: t.messages,
                                           working: t.working ? {since: t.working.since, model: t.working.model, doing: doing(t)} : null}));
      if (m.read && t.messages.some(function (x) { return x["new"] && !x.question; })) {
        t.messages.forEach(function (x) { if (!x.question) x["new"] = false; });
        poke();
      }
      return out;
    }
    if (path == "/pet-stop") {
      var s = T[m.conv], n = s && s.working ? 1 : 0;
      if (n) s.working = null;
      return {stopped: n};
    }
    if (path == "/pet-answer") {
      Object.keys(T).forEach(function (c) {
        T[c].messages.forEach(function (x) {
          if (x.question != m.id) return;
          x.question = null; x["new"] = false;
          if (m.id == 101) {  // the message to the seller
            if (m.answer == "Send it") {
              x.parts = [{card: vacuumCard({state: "done", status: "Sent", at: hm(), chosen: "Send it", note: "Your tap at " + hm() + "."})}];
              T[c].messages.push(msg("Mochi", stamp(), "Sent to Sanne at " + hm() + ". When she gives the address, the pickup goes on your calendar for 20:30 and you get one line with the address and the walk time.", {model: "claude-fable-5-2"}));
              due.push([later(11), function () {
                T[c].messages.push(msg("Mochi", stamp(), "> **Sanne, Marktplaats**\n> Kattenburgerkade 12\n\nSanne's address: **Kattenburgerkade 12**, tonight 20:30 (on your calendar). About 20 minutes on foot, 7 by bike.",
                  {"new": true, model: "claude-opus-5-5", parts: [
                    {card: {kind: "message", dir: "in", lead: "", who: "Sanne", via: "Marktplaats", app: "marktplaats", text: "Kattenburgerkade 12", at: "", state: "", status: ""}},
                    {text: "Sanne's address: **Kattenburgerkade 12**, tonight 20:30 (on your calendar). About 20 minutes on foot, 7 by bike."}]}));
                poke();
              }]);
            } else {
              x.parts = [{card: vacuumCard({state: "off", status: "Not sent · you said no", at: hm()})}];
            }
          } else {
            T[c].messages.push(msg("phone-app", stamp(), m.answer, {tap: true}));
            if (m.answer == "Not now") T[c].messages.push(msg("Mochi", stamp(), "Not booked. The shop's offer stands; say a day and I book it.", {model: "claude-opus-5-5"}));
            else {
              var slot = m.answer.replace("Book ", ""), day = /Wed/.test(slot) ? "Wed 9 Dec, 15:20–15:50" : "Thu 10 Dec, 15:00–15:30";
              work(c, "book", 3);
              finish(c, 12, "Booked: **" + day + "** at the bike shop. They're replacing the GPS for free. The booking page showed \"Thank you for your reservation\", and it's on your calendar with the address.\n\nBring the bike and your ID. To cancel, do it a day ahead or they charge €50.",
                {back: {when: "Thu 10 Dec, 10:00", line: "Bike GPS: did the swap make the tracker move?"}});
            }
          }
        });
      });
      return {ok: true};
    }
    if (path == "/pet-models") return {openrouter: {configured: false, recent: [], models: [], error: null}};
    if (path == "/send") {
      var c = m.conv;
      if (c == null) { c = next++; T[c] = {title: (m.text || "").split("\n")[0].slice(0, 80), working: null, back: null, via: "phone-app", messages: []}; }
      var a = answerTo(m.text || "", c);
      T[c].messages.push(msg("phone-app", stamp(), m.text || "", {id: m.id, state: "taken"}));
      if (a[4]) a[4]();
      work(c, a[0], a[1]);
      finish(c, a[0] == "plain" ? 4 : a[0] == "tuya" ? 13 : 8, a[2], a[3]);
      return {accepted: true, conv: c};
    }
    return {error: "That is not part of the recording."};
  }

  return {
    Date: D, answers: {}, request: fake,
    title: function (id) { return T[id] && T[id].title; },
    ask: function (text, conv) { return fake("/send", {id: "e" + (++seq), conv: conv, text: text}).conv; }
  };
}

(function () {
  var desktop = new URLSearchParams(location.search).get("view") === "desktop";
  var room = window.frameElement && window.frameElement.closest("[data-mochi-run]");
  function poke() {
    if (!room) return window.app.poke();
    room.querySelectorAll("iframe[data-mochi]").forEach(function (frame) {
      if (frame.contentWindow?.app?.poke) frame.contentWindow.app.poke();
    });
  }
  if (room) {
    window.frameElement.dataset.mochi = desktop ? "desktop" : "phone";
    if (room.recordingRun !== room.dataset.mochiRun) {
      room.recordingRun = room.dataset.mochiRun;
      room.recording = makeRecording(poke);
    }
  }
  var recording = room ? room.recording : makeRecording(poke);
  window.Date = recording.Date;
  // An open thread below the fold must not clear the other view’s unread badge.
  var visible = true;
  if (room && window.IntersectionObserver) {
    visible = false;
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && window.app) window.app.poke();
    }).observe(document.body);
  }

  function note(text) {  // a line for what the recording cannot do
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = text; el.hidden = false;
    clearTimeout(note.t); note.t = setTimeout(function () { el.hidden = true; }, 2600);
  }
  function tell(what) { try { parent.postMessage({mochiDemo: what}, location.origin); } catch (e) { } }
  function reply(id, path, body) {
    var data = {};
    try { data = JSON.parse(body || "{}"); } catch (e) { }
    setTimeout(function () {
      if (path == "/pet-thread") data.read = visible;
      var result = recording.request(path, data);
      window.app.done(id, result, null);
      if (["/send", "/pet-answer", "/pet-stop", "/pet-mark"].includes(path)) poke();
    }, path == "/send" ? 350 : 60);
  }
  var LIGHT = {scheme: "light", fg: "#1b1b1f", bg: "#fdfbff", muted: "#5d5e66", line: "#dcdce4", soft: "#f0f0f6", tint: "#dfe2f9",
               accent: "#4b5aa8", "on-accent": "#ffffff", link: "#3d4c99", danger: "#b3261e"};
  if (desktop) Object.assign(LIGHT, {fg: "#202020", muted: "#595959", bg: "#fff", soft: "#f3f5f7", accent: "#2269bf", tint: "#d8e8fa", link: "#15549d"});
  var store = {};
  window.Native = {
    desktop: desktop, answers: recording.answers, notify: poke,
    request: function (id, path, body) { reply(id, path, body); },
    send: function (id, body) { tell({did: "asked"}); reply(id, "/send", body); },
    pick: function () { note("The recording has no files to attach."); },
    drop: function () { },
    open: function (ref, name) { note(name + " stays at home: this is a recording."); },
    copy: function (text) { try { navigator.clipboard.writeText(text); } catch (e) { } },
    haptic: function () { },
    health: function () {
      return JSON.stringify({version: "1.14", linked: true, paired: true, ago: 140, queued: 0, wrong: [],
        on: ["where you are", "your notifications", "calls and texts", "which apps you use", "steps and what is connected", "the camera and microphone", "the phone’s controls"]});
    },
    fix: function () { },
    link: function (url) { try { window.open(url, "_blank", "noopener"); } catch (e) { } },
    exit: function () { },
    save: function (k, v) { store[k] = v; },
    load: function (k) { return store[k] || ""; },
    watch: function () { },
    screen: function (name, conv) { tell({screen: name, conv: conv}); },
    waiting: function (asks, news) { tell({asks: asks, news: news}); },
    linked: function () { return "1"; },
    theme: function () { return JSON.stringify(LIGHT); },
    ready: function () { tell({ready: true}); }
  };

  if (desktop) {
    document.title = "Mochi desktop";
    document.body.classList.add("desktop");
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "desktop.css";
    document.head.appendChild(css);
  }

  // The page around the phone can hand it a recorded ask, or open a conversation.
  addEventListener("message", function (e) {
    if (e.source !== parent || e.origin !== location.origin) return;
    var d = e.data && e.data.mochiDemo;
    if (!d) return;
    if (d.open != null && recording.title(+d.open)) window.app.open(+d.open, recording.title(+d.open));
    if (d.ask) {
      var c = d.conv != null ? +d.conv : null;
      if (c != null && !recording.title(c)) return;
      var made = recording.ask(d.ask, c);
      poke();
      setTimeout(function () { window.app.open(made, recording.title(made)); }, 250);
    }
  });
})();
