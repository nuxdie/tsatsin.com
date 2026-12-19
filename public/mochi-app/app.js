/* Mochi on the phone. The same list and conversations as the desk window, from the same brain: what needs him, what
   is being worked on, what is new, and the rest by day; a conversation as it was said; one box to write in.
   The app around this page (window.Native) does what a page cannot: it talks to the brain, picks and sends files,
   opens what is attached. Nothing here loads from outside, and what Mochi writes is shown as text, never as HTML. */
(function () {
"use strict";

var N = window.Native, app = window.app = {};
var HIM = ["telegram", "pig", "cli", "phone-app"];
var GAVE_UP = "I couldn't get this done after three tries";  // the brain's words for a run it gave up on
var MODELS = [["auto", "Auto", "Opus"], ["fable", "Fable", ""], ["agy", "Gemini", ""]];  // Auto: Opus answers him (mochi claude_model)
var TITLES = {opus: "Opus", claude: "Auto", codex: "Codex"};  // older picks still read right
var OR_RE = /^[A-Za-z0-9._~-]+\/[A-Za-z0-9._~:\/-]+$/;
var OR = {models: [], recent: [], byId: {}, configured: null, loaded: false, error: null};
var PICTURES = /\.(png|jpe?g|webp|gif|svg)$/i;
var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var HOLD = 4000;  // an answer can be taken back this long

function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; }
var ICON = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  more: svg('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>'),
  x: svg('<path d="M18 6L6 18M6 6l12 12"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  up: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  down: svg('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
  prev: svg('<path d="M18 15l-6-6-6 6"/>'),
  next: svg('<path d="M6 9l6 6 6-6"/>'),
  clip: svg('<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>'),
  file: svg('<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M13 2v7h7"/>'),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'),
  camera: svg('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  pencil: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>'),
  check: svg('<path d="M20 6L9 17l-5-5"/>'),
  hide: svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/>'),
  stop: svg('<rect class="solid" x="6" y="6" width="12" height="12" rx="2"/>'),
  again: svg('<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>'),
  open: svg('<path d="M5 12h14M12 5l7 7-7 7"/>')
};

function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c];
  });
}
function words(s) { return (s || "").split(/\s+/).filter(Boolean).join(" "); }
function uuid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16); });
}

// ---- text, as the desk window reads it

var md = window.markdownit("commonmark", {html: false, breaks: true, linkify: true}).enable(["table", "strikethrough", "linkify"]);
md.linkify.set({fuzzyLink: false, fuzzyEmail: false, fuzzyIP: false});  // a bare address is a link; a word with a dot in it is not
md.renderer.rules.image = function (tokens, i) {  // the page loads nothing from outside: a picture is its link
  var src = tokens[i].attrGet("src") || "";
  return '<a href="' + esc(src) + '">' + esc(tokens[i].content || src) + "</a>";
};
md.renderer.rules.fence = md.renderer.rules.code_block = function (tokens, i) {  // a block of code can be copied whole
  var code = tokens[i].content;
  return '<div class="block"><a class="copy" data-act="copy" data-text="' + esc(code) + '">Copy</a><pre><code>' + esc(code) + "</code></pre></div>\n";
};
md.renderer.rules.code_inline = function (tokens, i) {  // a code in the text (a login code, a command): a tap copies it
  var code = tokens[i].content;
  return '<a class="code" data-act="copy" data-text="' + esc(code) + '"><code>' + esc(code) + "</code></a>";
};

// A list whose every line begins with an hour is a day's stops: the hours get a column of their own.
var HOUR = /^(\d{1,2}:\d{2})(?:\s?[–-]\s?(\d{1,2}:\d{2}))?(?=[\s,:;.)]|$)[\s:,]*/;
md.core.ruler.push("agenda", function (state) {
  var toks = state.tokens;
  toks.forEach(function (tok, at) {
    if (tok.type != "bullet_list_open") return;
    var found = [], all = true, span = false;
    for (var n = at + 1; !(toks[n].type == "bullet_list_close" && toks[n].level == tok.level); n++) {
      if (toks[n].type != "list_item_open" || toks[n].level != tok.level + 1) continue;
      var inline = [toks[n + 1], toks[n + 2]].filter(function (t) { return t && t.type == "inline"; })[0];
      var kids = (inline && inline.children) || [], first = -1;
      for (var i = 0; i < kids.length && first < 0; i++)
        if (kids[i].type != "strong_open" && kids[i].type != "em_open" && (kids[i].type != "text" || kids[i].content)) first = i;
      var hit = first >= 0 && kids[first].type == "text" && HOUR.exec(kids[first].content);
      if (!hit) all = false; else if (hit[2]) span = true;
      found.push([toks[n], kids, first, hit]);
    }
    if (found.length < 2 || !all) return;
    tok.attrSet("class", "agenda" + (span ? " span" : ""));
    found.forEach(function (f) {
      var kids = f[1], first = f[2], hit = f[3];
      f[0].meta = {time: hit[1] + (hit[2] ? "–" + hit[2] : "")};
      kids[first].content = kids[first].content.slice(hit[0].length);
      var after = !kids[first].content && kids[first + 2];  // "**12:00** gym": what follows the hour begins the line
      if (after && after.type == "text") after.content = after.content.replace(/^[ :,–-]+/, "");
    });
  });
});
md.renderer.rules.list_item_open = function (tokens, i) {
  var hour = (tokens[i].meta || {}).time;
  return "<li>" + (hour ? "<time>" + esc(hour) + "</time>" : "");
};
function brief(url) {  // an address as it is shown: the site, and where on it if that is short enough to say something
  var rest = url.replace(/^https?:\/\/(www\.)?/, ""), cut = rest.indexOf("/"), host = cut < 0 ? rest : rest.slice(0, cut);
  var path = (cut < 0 ? "" : rest.slice(cut + 1)).replace(/\/+$/, ""), last = path.split("/").pop().split("?")[0];
  return host + (!path ? "" : path.length <= 30 ? "/" + path : last && last.length <= 24 && last != path ? "/…/" + last : "/…");
}
md.core.ruler.push("brief_addresses", function (state) {
  state.tokens.forEach(function (block) {
    (block.children || []).forEach(function (tok, i, kids) {
      if (tok.type != "link_open" || tok.markup != "linkify" || !kids[i + 1] || kids[i + 1].type != "text") return;
      tok.attrSet("title", tok.attrGet("href"));
      kids[i + 1].content = brief(tok.attrGet("href"));
    });
  });
});
function drawn(text) { return md.render((text || "").replace(/^[ \t]*[•◦▪][ \t]+/gm, "- ")); }  // a bullet typed as a sign is a list all the same
function filed(name) {  // a file as a thing: what kind it is, then its name
  var dot = name.lastIndexOf("."), kind = dot > 0 && name.length - dot <= 6 ? name.slice(dot + 1).toUpperCase() : "";
  return "<i>" + esc(kind || "FILE") + "</i><span>" + esc(kind ? name.slice(0, dot) : name) + "</span>";
}
// Where a message is: each platform's own mark and colour [colour, the mark as SVG on a 24 box]. Mail has no colour of its own.
var MARKS = {
  telegram: ["#29A9EB", "<circle cx=\"12\" cy=\"12\" r=\"10.5\" fill=\"#fff\"/><path fill=\"#29A9EB\" d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\"/>"],
  whatsapp: ["#25D366", "<circle cx=\"12\" cy=\"12\" r=\"10.5\" fill=\"#fff\"/><path fill=\"#25D366\" d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/>"],
  marktplaats: ["#EDA566", "<circle cx=\"12\" cy=\"12\" r=\"12\" fill=\"#EDA566\"/><path d=\"M8.3 6.6l7.3 4.5-7.3 4.5\" fill=\"none\" stroke=\"#2D3C4D\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8.1 18.6h8\" fill=\"none\" stroke=\"#2D3C4D\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>"],
  discord: ["#5865F2", "<path fill=\"#5865F2\" d=\"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z\"/>"],
  imo: ["#0A9DFF", "<rect width=\"24\" height=\"24\" rx=\"6.5\" fill=\"#0A9DFF\"/><path fill=\"#fff\" d=\"M12 5.6c-3.9 0-7 2.6-7 5.9 0 1.9 1 3.5 2.6 4.6L7 19l3.3-1.7c.5.1 1.1.2 1.7.2 3.9 0 7-2.7 7-6s-3.100-5.900-7-5.900z\"/>"],
  sms: ["#1A73E8", "<circle cx=\"12\" cy=\"12\" r=\"10.5\" fill=\"#fff\"/><path fill=\"#1A73E8\" d=\"M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zM4.911 7.089h11.456a2.197 2.197 0 0 1 2.165 2.19v5.863a2.213 2.213 0 0 1-2.177 2.178H8.04c-1.174 0-2.04-.99-2.04-2.178v-4.639L4.503 7.905c-.31-.42-.05-.816.408-.816zm3.415 2.19c-.347 0-.68.21-.68.544 0 .334.333.544.68.544h7.905c.346 0 .68-.21.68-.544 0-.334-.334-.545-.68-.545zm0 2.177c-.347 0-.68.21-.68.544 0 .334.333.544.68.544h7.905c.346 0 .68-.21.68-.544 0-.334-.334-.544-.68-.544zm-.013 2.19c-.346 0-.68.21-.68.544 0 .334.334.544.68.544h5.728c.347 0 .68-.21.68-.544 0-.334-.333-.545-.68-.545z\"/>"],
  mail: ["", "<path fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\" d=\"M3.5 6h17v12h-17zM3.5 6.6l8.500 6.400 8.500-6.400\"/>"]
};
function card(c, row) {  // a thing in a message that is not words: a message to or from someone, a login he is asked for
  var state = c.state || "", ended = "";
  var cap = [esc(c.lead || ""), c.who ? "<b>" + esc(c.who) + "</b>" : "", row ? "" : esc(c.more || "")].filter(Boolean).join(" ") + (c.via ? " · " + esc(c.via) : "")
    + (c.about && !row ? " · " + esc(c.about) : "");
  var mark = Object.prototype.hasOwnProperty.call(MARKS, c.app || "") ? MARKS[c.app] : ["", ""];
  var out = cap ? '<div class="cap">' + (mark[1] ? '<svg viewBox="0 0 24 24">' + mark[1] + "</svg>" : "") + cap + "</div>" : "";
  if (c.kind == "message") {
    out += '<div class="words">' + (row ? esc(c.text || "") : linked(c.text || ""))
      + (state == "done" ? '<span class="stamp">' + esc(c.at || "sent") + " ✓</span>" : "") + "</div>";
    if (state == "off") ended = (c.status || "") + (c.at ? " · " + c.at : "");
  } else if (c.status) ended = (state == "done" ? "✓ " : "") + c.status + (c.at ? " · " + c.at : "");
  if (ended) out += '<div class="foot ended">' + esc(ended) + "</div>";
  if (c.note && !row) out += '<div class="foot">' + esc(c.note) + "</div>";
  return '<div class="card ' + esc(c.dir || c.kind) + " " + esc(state) + (mark[0] ? " app app-" + esc(c.app) : "") + '">' + out + "</div>";
}

function plain(text) {
  var out = [];
  md.parse((text || "").replace(/\s*\[file: [^\]]+\]/g, ""), {}).forEach(function (tok) {
    if (tok.type == "inline") out.push((tok.children || []).map(function (c) {
      return c.type == "text" || c.type == "code_inline" ? c.content : c.type == "softbreak" || c.type == "hardbreak" ? " " : "";
    }).join(""));
    else if (tok.type == "fence" || tok.type == "code_block") out.push(tok.content);
  });
  return words(out.join(" "));
}
function subject(line) {  // [what a message is about, the rest of it]: its first clause heads a row of the list
  var stop = /[.?!:;](?=\s)/.exec(line.slice(18, 90)), head = line.slice(0, 80);
  var cut = stop ? 18 + stop.index + 1 : line.length <= 80 ? line.length : head.indexOf(" ") >= 0 ? head.lastIndexOf(" ") : 80;
  return [line.slice(0, cut).replace(/[ .:;]+$/, ""), line.slice(cut).trim()];
}
function ending(line, most) {  // what a message asks: its last question, or else how it ends
  most = most || 200;
  if (line.length <= most) return line;
  var parts = line.match(/\S[\s\S]*?(?:[.?!]+(?=\s|$)|$)/g) || [line], asks = [];
  parts.forEach(function (one, i) { if (/\?\s*$/.test(one)) asks.push(i); });
  var at = asks.length ? asks[asks.length - 1] : parts.length - 1, said = parts[at].trim();
  while (at && said.length < (/\?$/.test(said) ? 40 : 90) && said.length + parts[at - 1].length < most + 40) {
    at--;
    said = parts[at].trim() + " " + said;
  }
  return said.length <= most + 60 ? said : "…" + said.slice(-most);
}
function givenUp(text) {  // a notice that a run was given up on: [what was tried, why]
  if ((text || "").lastIndexOf(GAVE_UP, 0) != 0) return null;
  var rest = text.slice(GAVE_UP.length).replace(/^[: ]+/, ""), at = rest.indexOf("\n\n");
  return [words(at < 0 ? rest : rest.slice(0, at)), words(at < 0 ? "" : rest.slice(at + 2).split("\n").pop())];
}
function named(file) { return String(file || "").split("/").pop().replace(/^\d{8}-\d{6}(\.[0-9a-f]{4})?-/, ""); }
function openrouterId(model) {
  var raw = String(model || "").trim();
  if (/^openrouter:/i.test(raw)) raw = raw.slice(11).trim();
  return OR_RE.test(raw) ? raw : null;
}
function modelLabel(ident) {
  var built = MODELS.filter(function (m) { return m[0] == ident; })[0];
  if (built) return built[1];
  if (TITLES[ident]) return TITLES[ident];
  var mid = openrouterId(ident);
  if (!mid) return MODELS[0][1];
  var info = OR.byId[mid], name = (info && info.name) || mid;
  var i = name.indexOf(": ");
  if (i >= 0) name = name.slice(i + 2);
  return name.length > 20 ? name.slice(0, 19).replace(/\s+$/, "") + "…" : name;
}
function formatOrMeta(m) {
  var out = [];
  if (m.ctx) out.push(m.ctx >= 1e6 ? (m.ctx % 1e6 == 0 ? (m.ctx / 1e6) + "M" : (m.ctx / 1e6).toFixed(1) + "M") + " ctx" : Math.floor(m.ctx / 1000) + "k ctx");
  if (m.in === 0 && m.out === 0) out.push("free");
  else if (m.in != null && m.out != null) out.push("$" + m.in + " / $" + m.out + " /M");
  if (m.tools === false) out.push("no tools");
  return out.join(" · ");
}
function loadModels(refresh) {
  return call("/pet-models", {refresh: !!refresh}, 20).then(function (r) {
    var d = r.result && r.result.openrouter;
    if (d && Array.isArray(d.models)) {
      OR.models = d.models;
      OR.byId = {};
      d.models.forEach(function (m) { if (m && m.id) OR.byId[m.id] = m; });
      if (Array.isArray(d.recent)) {
        var merged = d.recent.slice();
        OR.recent.forEach(function (x) { if (merged.indexOf(x) < 0) merged.push(x); });
        OR.recent = merged.slice(0, 8);
      }
      if (d.configured != null) OR.configured = !!d.configured;
      OR.error = d.error || null;
      OR.loaded = true;
    } else if (r.error) {
      OR.error = r.error;
    }
    return OR;
  });
}
function engine(model) {
  if (!model) return "";
  var mid = openrouterId(model);
  if (mid) return mid;
  return /opus/.test(model) ? "Opus" : /fable/.test(model) ? "Fable" : /gemini/.test(model) ? "Gemini"
    : /claude/.test(model) ? "Claude" : "Codex";
}
function moment(value) {
  var d = new Date(String(value).replace(" ", "T").replace(/(\.\d{3})\d+/, "$1"));
  return isNaN(d) ? new Date() : d;
}
function midnight(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function daysAgo(when) { return Math.round((midnight(new Date()) - midnight(when)) / 864e5); }
function clock(when) { return ("0" + when.getHours()).slice(-2) + ":" + ("0" + when.getMinutes()).slice(-2); }
function day(when) {
  var n = daysAgo(when);
  return n == 0 ? "Today" : n == 1 ? "Yesterday" :
    DAYS[when.getDay()] + " " + when.getDate() + " " + MONTHS[when.getMonth()] + (n > 300 ? " " + when.getFullYear() : "");
}
function elapsed(value) {
  var minutes = Math.floor((Date.now() - moment(value)) / 60000);
  return minutes < 1 ? "just now" : minutes < 90 ? minutes + " min" : Math.floor(minutes / 60) + " h";
}
function linked(text) {  // his own words: as typed, a bare address made a link
  var out = "", at = 0, m, re = /https?:\/\/[^\s<>"']+/g;
  while ((m = re.exec(text))) {
    var url = m[0].replace(/[.,;:!?]+$/, "");
    if (/\)$/.test(url) && url.indexOf("(") < 0) url = url.slice(0, -1);
    out += esc(text.slice(at, m.index)) + '<a href="' + esc(url) + '">' + esc(url) + "</a>";
    at = re.lastIndex = m.index + url.length;
  }
  return out + esc(text.slice(at));
}

// ---- what is on the screen

var answers = N.answers || {};  // the two views share the same four-second undo window
var S = {
  active: true, screen: "list", conv: null, list: null, drawn: "", query: "", thread: null, shown: {}, first: true, newAt: null,
  pending: [],             // what he just sent that has not come back from the brain yet
  going: {},              // answers on their way
  awaiting: {},            // conversations he wrote in from here whose answer he has not looked at yet
  drafts: {}, asked: {list: 0, thread: 0}, fails: 0, sheet: null, find: "", hits: [], hit: 0, menuAt: 0, again: null
};
var seq = 0, calls = {};

function call(path, data, timeout) {  // -> {result, error}; no result at all means no home was reachable
  return new Promise(function (done) {
    var id = String(++seq);
    calls[id] = done;
    N.request(id, path, JSON.stringify(data || {}), timeout || 10);
  });
}
app.done = function (id, result, error) {
  var done = calls[id];
  delete calls[id];
  if (done) done({result: result, error: error || (result && result.error) || (result == null ? "Mochi’s brain is out of reach right now." : null),
                  reached: result != null});
};
function reached(ok) {  // one miss is a tunnel; two in a row is worth saying
  S.fails = ok ? 0 : S.fails + 1;
  var out = S.fails >= 2;
  ["banner-list", "banner-chat"].forEach(function (id) {
    var b = $(id);
    if (out && !b.dataset.sticky) { b.innerHTML = "<span>Mochi’s brain is out of reach. Trying again…</span>"; b.className = "banner"; b.hidden = false; b.dataset.link = "1"; }
    else if (!out && b.dataset.link) { b.hidden = true; delete b.dataset.link; }
  });
}
var problemTimer;
function problem(text) {  // something he did has not worked: it stays long enough to read
  ["banner-list", "banner-chat"].forEach(function (id) {
    var b = $(id);
    b.innerHTML = "<span>" + esc(text) + '</span><button data-act="dismiss" aria-label="Dismiss">' + ICON.x + "</button>";
    b.className = "banner bad"; b.hidden = false; b.dataset.sticky = "1"; delete b.dataset.link;
  });
  clearTimeout(problemTimer);
  problemTimer = setTimeout(dismiss, 12000);
}
function dismiss() {
  clearTimeout(problemTimer);
  ["banner-list", "banner-chat"].forEach(function (id) { $(id).hidden = true; delete $(id).dataset.sticky; });
}
var toastTimer;
function toast(text) {
  $("toast").textContent = text; $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { $("toast").hidden = true; }, 1600);
}
function sheet(title, items) {
  S.sheet = items = items.filter(Boolean);
  $("sheet").innerHTML = (title ? "<h3>" + esc(title) + "</h3>" : "") + items.map(function (it, i) {
    return '<button data-sheet="' + i + '"' + (it.on ? ' class="on"' : "") + ">" + (it.icon || "") + "<span>" + esc(it.label)
      + (it.note ? "<small>" + esc(it.note) + "</small>" : "") + "</span></button>";
  }).join("");
  $("shade").hidden = $("sheet").hidden = false;
}
function closeSheet() { S.sheet = null; $("shade").hidden = $("sheet").hidden = true; }

var pig = phonePig($("mochi"), window.wardrobe);
function dressPig() {
  pig.update(S.active && (N.desktop || S.screen == "list") && !$("bar-list").hidden, pigScene(S.list));
}
function setScreen(name, still) {
  S.screen = name;
  dressPig();
  document.body.classList.toggle("still", !!still);
  document.body.classList.toggle("in-chat", name == "chat");
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  if (N.desktop) markCurrent();
  N.screen(name, S.conv == null ? "" : String(S.conv));
}

// ---- writing

function Composer(root, hint, key, submit) {
  var me = this;
  this.root = root; this.key = key; this.files = []; this.model = "auto"; this.retry = null;
  root.innerHTML = '<div class="chips"></div><div class="field"><button class="icon" data-c="attach" aria-label="Attach">' + ICON.plus
    + '</button><textarea rows="1" placeholder="' + esc(hint) + '"></textarea><button class="model" data-c="model" hidden></button>'
    + '<button class="send" data-c="send" aria-label="Send" disabled>' + ICON.up + "</button></div>";
  this.ta = root.querySelector("textarea");
  this.ta.addEventListener("input", function () { me.changed(); });
  this.ta.addEventListener("keydown", function (e) { if (e.key == "Enter" && !e.isComposing && (e.ctrlKey || e.metaKey || (N.desktop && !e.shiftKey))) { e.preventDefault(); submit(me); } });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-c]");
    if (!b) return;
    if (b.dataset.c == "send") submit(me);
    else if (b.dataset.c == "attach") me.choose();
    else if (b.dataset.c == "model") me.pickModel();
    else if (b.dataset.c == "unabout") { me.about = null; me.changed(); }
    else if (b.dataset.c == "drop") {
      var gone = me.files.splice(+b.dataset.i, 1)[0];
      if (gone) N.drop(gone.id);
      me.changed();
    }
  });
  this.changed(true);
}
Composer.prototype.text = function () { return this.ta.value; };
Composer.prototype.empty = function () { return !this.ta.value.trim() && !this.files.length; };
Composer.prototype.changed = function (quiet) {
  var ta = this.ta;
  this.root.querySelector(".send").disabled = this.empty();
  var model = this.root.querySelector(".model");
  model.textContent = modelLabel(this.model);
  model.className = "model" + (this.model == "auto" ? "" : " chosen");
  model.hidden = this.empty() && this.model == "auto";
  ta.style.height = "auto";  // after the chip beside it has its width: that is what the lines wrap against
  ta.style.height = ta.scrollHeight + "px";
  this.root.querySelector(".chips").innerHTML = (this.about ? '<div class="chip about"><span>↳ ' + esc(this.about.name)
    + '</span><button data-c="unabout" aria-label="Not about it">' + ICON.x + "</button></div>" : "") + this.files.map(function (f, i) {
    var drop = '<button data-c="drop" data-i="' + i + '" aria-label="Remove ' + esc(f.name) + '">' + ICON.x + "</button>";
    return f.picture ? '<div class="chip shot"><img src="/local/' + encodeURIComponent(f.id) + '" alt="' + esc(f.name) + '">' + drop + "</div>"
      : '<div class="chip">' + ICON.file + "<span>" + esc(f.name) + "</span>" + drop + "</div>";
  }).join("");
  if (!quiet) keep(this);
};
Composer.prototype.put = function (d) {  // what is being written here: {text, files, retry, model}
  d = d || {};
  this.ta.value = d.text || ""; this.files = (d.files || []).slice(); this.retry = d.retry || null; this.model = d.model || "auto";
  this.about = d.about || null;
  this.changed(true);
};
Composer.prototype.draft = function () { return {text: this.ta.value, files: this.files.slice(), retry: this.retry, model: this.model}; };
Composer.prototype.choose = function () {
  var me = this;
  sheet("Attach", [
    {label: "Photos", icon: ICON.image, act: function () { N.pick("photos", me.key); }},
    {label: "Camera", icon: ICON.camera, act: function () { N.pick("camera", me.key); }},
    {label: "Files", icon: ICON.file, act: function () { N.pick("files", me.key); }}
  ]);
};
Composer.prototype.chooseModel = function (ident) {
  this.model = ident;
  var mid = openrouterId(ident);
  if (mid) OR.recent = [mid].concat(OR.recent.filter(function (x) { return x != mid; })).slice(0, 8);
  this.changed();
};
Composer.prototype.pickModel = function () {
  var me = this;
  var items = MODELS.map(function (m) {
    return {label: m[1], note: m[2], icon: me.model == m[0] ? ICON.check : svg(""), on: me.model == m[0],
            act: function () { me.chooseModel(m[0]); }};
  });
  var curMid = openrouterId(me.model);
  var recent = OR.recent.slice();
  if (curMid && recent.indexOf(curMid) < 0) recent.unshift(curMid);
  recent.slice(0, 5).forEach(function (mid) {
    var ident = "openrouter:" + mid;
    items.push({label: modelLabel(ident), note: mid, icon: me.model == ident ? ICON.check : svg(""), on: me.model == ident,
                act: function () { me.chooseModel(ident); }});
  });
  items.push({label: "OpenRouter models…", note: "Browse https://openrouter.ai/models", icon: ICON.search,
              act: function () { me.pickOpenRouter(); }});
  sheet("Who answers", items);
  if (!OR.loaded) loadModels(false);
};
Composer.prototype.pickOpenRouter = function () {
  var me = this, curMid = openrouterId(me.model), box = $("sheet");
  S.sheet = [];
  box.innerHTML = '<div class="or-sheet"><div class="or-head"><h3>OpenRouter models</h3><button class="plain" data-or="refresh">Refresh</button></div>'
    + '<div class="or-search"><input type="search" id="or-q" placeholder="Search (deepseek, qwen, glm, free…)" autocomplete="off" spellcheck="false"></div>'
    + '<div class="or-warn" id="or-warn" hidden></div><div class="or-stat" id="or-stat">Loading models…</div><div class="or-list" id="or-list"></div></div>';
  $("shade").hidden = box.hidden = false;
  var input = $("or-q"), warn = $("or-warn"), stat = $("or-stat"), list = $("or-list");
  function render() {
    if (!S.sheet) return;
    if (OR.configured === false) {
      warn.textContent = "No OpenRouter API key on the leader yet (~/.config/mochi/openrouter.key).";
      warn.hidden = false;
    } else {
      warn.hidden = true;
    }
    var raw = (input.value || "").trim(), terms = raw ? raw.toLowerCase().split(/\s+/) : [];
    var matches;
    if (terms.length) {
      matches = OR.models.filter(function (m) {
        var hay = (m.id + " " + (m.name || "") + (m.in === 0 && m.out === 0 ? " free" : "")).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) >= 0; });
      });
    } else {
      var seen = {}, rec = OR.recent.map(function (id) {
        seen[id] = 1;
        return OR.byId[id] || {id: id, name: id, ctx: 0, in: null, out: null, tools: true};
      });
      matches = rec.concat(OR.models.filter(function (m) { return !seen[m.id]; }));
    }
    var rows = [];
    var customMid = openrouterId(raw);
    if (customMid && !matches.some(function (m) { return m.id == customMid; })) {
      rows.push({id: customMid, name: "Use custom model: " + customMid, ctx: 0, in: null, out: null, tools: true});
    }
    var limit = 80;
    rows = rows.concat(matches.slice(0, limit));
    S.sheet = rows.map(function (m) { return {act: function () { me.chooseModel("openrouter:" + m.id); }}; });
    list.innerHTML = rows.map(function (m, i) {
      var meta = formatOrMeta(m), note = m.id + (meta ? " · " + meta : "");
      return '<button data-sheet="' + i + '"' + (m.id == curMid ? ' class="on"' : "") + ">"
        + (m.id == curMid ? ICON.check : svg("")) + "<span>" + esc(m.name || m.id) + "<small>" + esc(note) + "</small></span></button>";
    }).join("");
    if (!OR.models.length && OR.error) stat.textContent = "Could not load catalog (" + OR.error + "). Type any org/model ID.";
    else if (!OR.models.length) stat.textContent = "Loading models…";
    else stat.textContent = matches.length + " of " + OR.models.length + " models" + (matches.length > limit ? " (type to filter)" : "");
  }
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key == "Enter" && S.sheet && S.sheet.length) { e.preventDefault(); var first = S.sheet[0]; closeSheet(); first.act(); }
  });
  box.querySelector('[data-or="refresh"]').addEventListener("click", function () {
    stat.textContent = "Refreshing…";
    loadModels(true).then(render);
  });
  render();
  loadModels(false).then(render);
  setTimeout(function () { input.focus(); }, 60);
};

var ask, reply, keepTimer;
function draftKey(conv) { return conv == null ? "new" : String(conv); }
function keep(c) {  // what he is writing survives leaving the conversation, and (its words) closing the app
  var at = c === ask ? "new" : draftKey(S.conv);
  if (c !== ask && S.conv == null) return;
  if (c.empty() && !c.retry) delete S.drafts[at]; else S.drafts[at] = c.draft();
  clearTimeout(keepTimer);
  keepTimer = setTimeout(saveDrafts, 400);
}
function saveDrafts() {
  var out = {};
  Object.keys(S.drafts).forEach(function (k) { if (S.drafts[k].text) out[k] = {text: S.drafts[k].text, model: S.drafts[k].model}; });
  N.save("drafts", JSON.stringify(out));
}

function send(c) {
  var conv = c === ask ? null : S.conv, text = c.text().trim(), files = c.files.slice(), about = c === ask ? c.about : null;
  if (!text && !files.length) return;
  var big = files.filter(function (f) { return f.size > 25 * 1048576; })[0];
  if (big) return problem(big.name + " is over 25 MB.");
  var sig = text + "\n" + files.map(function (f) { return f.id; }).join(","), model = c.model;
  var eid = c.retry && c.retry.sig == sig ? c.retry.id : uuid();  // the same words again are the same turn: sent once
  var p = {id: eid, at: new Date().toISOString(), author: "phone-app", text: text, files: files, conv: conv, sig: sig};
  S.pending.push(p);
  c.put({});  // who answers is chosen per message: the next one is Mochi's pick again
  keep(c);
  if (conv != null) S.newAt = null;  // he has answered what was new
  redraw();
  if (conv != null) scroll.end(); else $("rows").scrollTop = 0;  // where what he just said shows
  var id = String(++seq);
  calls[id] = function (r) {
    if (r.error) {  // back where he wrote it, with the reason
      S.pending = S.pending.filter(function (x) { return x !== p; });
      restore(conv, {text: text, files: files, retry: {id: eid, sig: sig}, model: model}, r.error);
    } else {
      p.accepted = Date.now();
      if (conv != null) { N.watch(String(conv)); S.awaiting[conv] = 1; N.save("awaiting", JSON.stringify(S.awaiting)); }
      if (N.desktop && conv == null && r.result.conv && S.screen == "list") {
        if (!$("bar-search").hidden) searching(false);
        openThread(r.result.conv);
      } else if (about && about.conv) {  // said in the conversation it belongs to: there it is
        S.pending = S.pending.filter(function (x) { return x !== p; });
        openThread(about.conv, about.name);
      }
      loadList(); loadThread();
    }
    redraw();
  };
  var turn = {id: eid, conv: conv, text: text, backend: model, ui: conv == null ? "ask" : "chat", files: files.map(function (f) { return f.id; })};
  if (about) turn.about = about.id;
  N.send(id, JSON.stringify(turn));
}
function restore(conv, d, error) {
  var c = conv == null ? ask : reply, here = conv == null || (S.conv == conv);
  var was = here ? c.draft() : S.drafts[draftKey(conv)] || {};
  if (was.text && was.text.trim()) { d.text = d.text + "\n" + was.text; d.retry = null; }  // he has written on since: both stay
  d.files = d.files.concat(was.files || []);
  if (here) c.put(d);
  S.drafts[draftKey(conv)] = d;
  saveDrafts();
  problem("Not sent: " + error);
}
function forget(p) { (p.files || []).forEach(function (f) { N.drop(f.id); }); }

// ---- the list

function loadList(mark) {
  if (!N.linked()) return drawList();
  var n = ++S.asked.list, data = Object.assign({}, mark || {});
  if (S.query) data.find = S.query;
  call(mark ? "/pet-mark" : "/pet-list", data).then(function (r) {
    if (n != S.asked.list) return;
    reached(r.reached);
    if (r.error) {
      if (mark && r.reached) problem(r.error);
      if (!S.list) drawList();  // nothing to show yet: not what stood there before the phone was linked
      return;
    }
    S.list = r.result;
    drawList();
  });
}
function pills(question) {
  var held = answers.held && answers.held.sid == question.id && answers.held.choice, gone = S.going[question.id];
  if (held || gone) return '<div class="pills"><button class="pill chosen' + (held ? " held" : "") + '">' + esc(held || gone) + "</button>"
    + (held ? '<button class="pill undo" data-act="undo">Undo</button>' : "") + "</div>";
  return '<div class="pills">' + String(question.options || "").split("|").filter(Boolean).map(function (c) {
    return '<button class="pill" data-act="answer" data-sid="' + esc(question.id) + '" data-choice="' + esc(c) + '">' + esc(c) + "</button>";
  }).join("") + (question.until ? '<span class="until">until ' + esc(question.until) + "</span>" : "") + "</div>";
}
function row(group, it) {
  var answered = S.awaiting[it.conv] && !it.working && !it.mine;  // what he was waiting for is there
  var when = moment(it.updated), n = daysAgo(when), fresh = !!(it["new"] || it.question || answered);
  var said = plain(it.preview), asked = it.question && plain(it.question.text), title, rest, lines = "two";
  if (it.his) { title = plain(it.title) || "Conversation"; rest = (it.mine ? "You: " : "") + said; }
  else { var cut = subject(asked || said); title = cut[0]; rest = cut[1]; }
  if (asked) { rest = ending(asked.lastIndexOf(title, 0) == 0 ? asked.slice(title.length).replace(/^[ .:;]+/, "") : asked); lines = "asked"; }
  else if (it.his && it.mine && said.slice(0, 60).toLowerCase() == title.slice(0, 60).toLowerCase()) rest = it.working ? "" : "No answer";
  var step = it.working && !asked && S.list && S.list.doing && S.list.doing[it.conv];
  if (step) rest = step;  // a run is on it: what it is at right now, where the row otherwise repeats his ask
  var failed = asked ? null : givenUp(it.preview);
  if (failed) { title = subject(plain(failed[0]))[0] || title; rest = failed[1] ? " · " + failed[1] : ""; }
  var at = it.working ? elapsed(it.working.since) : n == 0 || group == "Today" || group == "Yesterday" ? clock(when) : n == 1 ? "Yesterday"
    : n < 7 ? DAYS[when.getDay()].slice(0, 3) : when.getDate() + " " + MONTHS[when.getMonth()].slice(0, 3);
  var body = (failed ? '<span class="bad">Given up</span>' : "") + esc(rest);
  if (it.hit && S.query) {  // found by a search: the passage, with the words marked
    var q = S.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    body = plain(it.hit).split(new RegExp("(" + q + ")", "i")).map(function (piece, i) { return i % 2 ? "<b>" + esc(piece) + "</b>" : esc(piece); }).join("");
  }
  var draft = S.drafts[draftKey(it.conv)], thing = it.question && it.question.card && it.question.card.kind == "message" ? it.question.card : null;
  if (thing) { title = plain(it.title) || "Conversation"; body = ""; }  // a message that waits for his tap: the row is the message itself
  if (it.attachment && body) body = ICON.clip + body;  // something came with it
  return '<div class="row' + (fresh ? " fresh" : "") + (asked ? " ask" : "") + (failed ? " notice" : "") + '" data-act="thread" data-conv="' + esc(it.conv) + '">'
    + '<div class="mark">' + (it.working ? '<i class="spin"></i>' : fresh ? '<i class="dot"></i>' : "") + "</div>"
    + '<div class="what"><div class="top"><span class="name">' + esc(title) + "</span>"
    + (draft && draft.text ? '<span class="glyph" aria-label="You were writing something here">' + ICON.pencil + "</span>" : "")
    + (it.attachment && !body ? '<span class="glyph">' + ICON.clip + "</span>" : "")
    + (it.back ? '<span class="glyph back" aria-label="Mochi returns ' + esc(it.back.when) + '">↻</span>' : "")
    + '<span class="when">' + esc(at) + "</span></div>"
    + (body ? '<div class="rest ' + lines + '">' + body + "</div>" : "") + (thing ? card(thing, true) : "")
    + (it.question ? pills(it.question) : "") + "</div></div>";
}
function waitingRow(p) {  // an ask on its way to the brain
  return '<div class="row"><div class="mark"><i class="spin"></i></div><div class="what"><div class="top"><span class="name">'
    + esc(words(p.text) || (p.files[0] && p.files[0].name) || "") + '</span><span class="when">' + (p.accepted ? "just now" : "sending") + "</span></div></div></div>";
}
function drain() {  // the line under a held answer runs from when he tapped, however often the row is drawn again
  document.querySelectorAll(".pill.held").forEach(function (e) { e.style.animationDelay = (answers.held ? answers.held.at - Date.now() : 0) + "ms"; });
}
function drawList() {
  dressPig();
  var out = [], last = null, open = {}, waits = 0, items = [];
  if (!N.linked()) {
    out.push('<div class="empty"><b>This phone is not linked to Mochi yet</b>Run the app’s install script on the desk with the phone connected.</div>');
  } else {
    var groups = (S.list && S.list.groups) || [], ahead = S.list && S.list.ahead, lost = amiss();
    if (lost.length && !S.query) out.push('<button class="amiss" data-act="amiss"><i></i><span>'
      + esc(lost.length == 1 ? lost[0].line : "Mochi has lost " + lost.length + " things on this phone") + "</span><b>" + (lost.length == 1 ? "Fix" : "See") + "</b></button>");
    if (ahead && ahead.next && !S.query) out.push('<button class="ahead" data-act="ahead">Mochi returns to ' + ahead.count
      + '<i>·</i>next ' + esc(ahead.next.when) + " <b>" + esc(ahead.next.name) + "</b></button>");
    groups.forEach(function (g) { g.items.forEach(function (it) { items.push(it); if (it.question) open[it.question.id] = 1; }); });
    Object.keys(S.going).forEach(function (sid) { if (!open[sid]) delete S.going[sid]; });  // answered: the brain has it
    S.pending = S.pending.filter(function (p) {  // a new ask has arrived when its row is there
      if (p.conv != null || !p.accepted) return true;
      var head = words(p.text).slice(0, 30).toLowerCase(), there = items.some(function (it) {
        return it.his && moment(it.updated) >= moment(p.at) - 5000 && (plain(it.title).toLowerCase().lastIndexOf(head, 0) == 0 || plain(it.preview).toLowerCase().lastIndexOf(head, 0) == 0);
      });
      if (there || Date.now() - p.accepted > 20000) { forget(p); return false; }
      return true;
    });
    var mine = S.query ? [] : S.pending.filter(function (p) { return p.conv == null; });
    groups.forEach(function (g) {
      if (g.name == "Needs you") waits = g.items.length;
      var rows = g.items.slice();
      if (g.name == "Working" && mine.length) { out.push(heading("Working")); last = "Working"; mine.forEach(function (p) { out.push(waitingRow(p)); }); mine = []; }
      rows.forEach(function (it) {
        var n = daysAgo(moment(it.updated));
        var name = g.name != "Earlier" ? g.name : n == 0 ? "Today" : n == 1 ? "Yesterday" : n < 7 ? "This week" : "Older";
        if (name != last) out.push(heading(last = name));
        out.push(row(name, it));
      });
    });
    if (mine.length) { out.unshift(heading("Working") + mine.map(waitingRow).join("")); }
    if (!items.length && !mine.length && !S.pending.length) out.push(S.query ? '<div class="empty">Nothing said about “' + esc(S.query) + "”.</div>"
      : S.list ? '<div class="empty"><b>Nothing yet</b>What you ask and what Mochi tells you appears here.</div>' : "");
  }
  var html = out.join("");
  if (html != S.drawn) { $("rows").innerHTML = S.drawn = html; drain(); }
  if (N.desktop) markCurrent();
  $("waits").textContent = waits; $("waits").hidden = !waits;
  var news = items.filter(function (it) { return it["new"] && !it.question; }).length;
  if (S.list && !S.query && S.told != waits + "/" + news) { S.told = waits + "/" + news; N.waiting(waits, news); }  // the app's own notification line says what waits
}
function heading(name) {
  return '<div class="group' + (name == "Needs you" ? " needs" : "") + '"><span>' + esc(name) + "</span></div>";
}
function find(q) {
  S.query = q.trim();
  $("b-search-clear").hidden = !q;
  clearTimeout(find.timer);
  find.timer = setTimeout(loadList, 250);
}
function searching(on) {
  $("bar-list").hidden = on; $("bar-search").hidden = !on; $("ask").hidden = !N.desktop && on;  // one box to type in at a time
  if (on) $("q").focus(); else { $("q").value = ""; if (S.query) { S.query = ""; S.list = null; S.drawn = null; loadList(); } $("b-search-clear").hidden = true; }
}
function item(conv) {
  var found = null;
  ((S.list && S.list.groups) || []).forEach(function (g) { g.items.forEach(function (it) { if (String(it.conv) == String(conv)) found = it; }); });
  return found;
}
function rowMenu(conv) {
  var it = item(conv);
  if (!it) return;
  var acts = [
    it.working && {label: "Stop", icon: ICON.stop, act: function () { stop(it.conv); }},
    it.his && {label: "Ask again…", icon: ICON.again, act: function () { S.again = it.conv; openThread(it.conv, it.title); }}
  ].filter(Boolean);
  if (acts.length) sheet(plain(it.title) || subject(plain(it.preview))[0], acts);
}

// ---- what Mochi returns to: the time ahead in a few lines, each matter by its name. Nothing to tick off: he picks
// a name to read what will be looked at, and can say something about it.

function aheadItem(id) {
  var found = null;
  ((S.list && S.list.ahead && S.list.ahead.spans) || []).forEach(function (sp) { sp.items.forEach(function (i) { if (i.id == id) found = i; }); });
  return found;
}
function showAhead(picked) {
  var ahead = S.list && S.list.ahead, it = picked && aheadItem(picked);
  if (!ahead) return;
  var at = $("sheet").querySelector(".horizon") ? $("sheet").scrollTop : 0;  // picking a name leaves the page where it is
  S.sheet = [];
  S.picked = it ? it.id : null;
  $("sheet").innerHTML = '<div class="horizon"><h3>Mochi returns to</h3><p class="whose">On its own, when the time comes. Nothing here waits for you.</p><dl>'
    + ahead.spans.map(function (sp) {
      return "<dt>" + esc(sp.name) + "</dt><dd>" + sp.items.map(function (i, n) {
        return '<span class="it' + (i.name.length > 30 ? " long" : "") + '"><a data-act="pick" data-id="' + esc(i.id) + '"' + (it && i.id == it.id ? ' class="on"' : "")
          + ">" + esc(i.name) + '</a><span class="w">' + esc(i.when) + "</span>" + (n < sp.items.length - 1 ? '<span class="sep">·</span>' : "") + "</span>";
      }).join(" ") + "</dd>";
    }).join("") + "</dl>"
    + (it ? '<div class="about"><b>' + esc(it.name) + '</b> <span class="when">· ' + esc(it.full) + "</span>"
      + (it.line ? "<p>" + esc(it.line.charAt(0).toUpperCase() + it.line.slice(1)) + "</p>" : "")
      + '<div class="acts">' + (it.conv ? '<button class="pill" data-act="ahead-open" data-conv="' + esc(it.conv) + '">Open its conversation</button>' : "")
      + '<button class="pill" data-act="ahead-say" data-id="' + esc(it.id) + '">Say something about it</button></div></div>' : "")
    + "</div>";
  $("shade").hidden = $("sheet").hidden = false;
  $("sheet").scrollTop = at;
  if (N.desktop) $("sheet").querySelectorAll("[data-act=pick]").forEach(function (link) {
    link.tabIndex = 0;
    link.setAttribute("role", "button");
    link.setAttribute("aria-expanded", String(link.dataset.id == picked));
  });
}

// ---- Mochi on this phone. Nothing to set: what it uses here is on, or the list says in a line what went missing and
// a tap goes to the Android screen that puts it back. The pig in the corner opens the whole of it.

function look() { try { S.phone = JSON.parse(N.health() || "null"); } catch (e) { S.phone = null; } }
function amiss() { return (S.phone && S.phone.wrong) || []; }
function showPhone() {
  var p = S.phone;
  if (!p) return;
  var wrong = p.wrong.slice(), on = p.on, late = p.paired && p.ago > 20 * 60, min = Math.round(p.ago / 60);
  var span = min < 90 ? min + " min" : min < 2880 ? Math.round(min / 60) + " h" : Math.round(min / 1440) + " days", last = min < 1 ? "just now" : span + " ago";
  if (late) wrong.push({key: "reports", line: "Nothing has reached Mochi for " + span, again: 1,
                        note: (p.queued ? p.queued + (p.queued == 1 ? " report waits" : " reports wait") + " on the phone. " : "") + "This mends itself when the phone is online."});
  var foot = ["Version " + p.version,
    !p.linked ? "not linked to Mochi’s homes" : S.fails >= 2 ? "no home answers right now" : "talks to Mochi’s homes",
    !p.paired ? "its reports are not paired" : p.ago < 0 ? "no report has gone yet" : late ? "" : "last report " + last].filter(Boolean);
  S.sheet = [];
  $("sheet").innerHTML = '<div class="phone"><h3>Mochi on this phone</h3>'
    + wrong.map(function (w) {
      return '<button data-act="fix" data-key="' + esc(w.key) + '"><span>' + esc(w.line) + "<small>" + esc(w.note) + "</small></span><b>" + (w.again ? "Retry" : "Fix") + "</b></button>";
    }).join("")
    + (on.length ? "<p>" + (wrong.length ? "It still has " : "It has ") + esc(on.length > 1 ? on.slice(0, -1).join(", ") + " and " + on[on.length - 1] : on[0])
      + "." + (wrong.length ? "" : " Nothing to set here: if one of these goes missing, the list will say so.") + "</p>" : "")
    + '<p class="foot">' + esc(foot.join(" · ")) + "</p></div>";
  $("shade").hidden = $("sheet").hidden = false;
}
function stop(conv) {
  call("/pet-stop", {conv: conv}).then(function (r) {
    if (r.error) return problem(r.error);
    toast(r.result.stopped ? "Stopped" : "Nothing was running");
    loadList(); loadThread();
  });
}

// ---- answers: one tap, and a few seconds in which it can be taken back

function answer(sid, choice) {
  if (answers.held) deliver();  // another question answered meanwhile: the first one goes now
  var timer = setTimeout(deliver, HOLD);
  answers.held = {sid: sid, choice: choice, at: Date.now(), cancel: function () { clearTimeout(timer); }};
  N.notify();
  N.haptic();
  redraw();
}
function undo() {
  if (!answers.held) return;
  answers.held.cancel();
  answers.held = null;
  N.notify();
  redraw();
}
function deliver() {
  var h = answers.held;
  if (!h) return;
  h.cancel();
  answers.held = null;
  S.going[h.sid] = h.choice;
  redraw();
  call("/pet-answer", {id: h.sid, answer: h.choice}, 20).then(function (r) {
    if (r.error) { delete S.going[h.sid]; problem("“" + h.choice + "” did not go through: " + r.error); redraw(); return; }
    loadList(); loadThread();
  });
}

// ---- a conversation

var scroll = (function () {  // at the end and staying there, or held where the new begins; only his own finger lets go of the end
  var box = $("msgs"), t = $("t"), jump = $("jump"), pinned = true, anchor = null, touched = 0;
  function atEnd() { return box.scrollHeight - box.scrollTop - box.clientHeight < 48; }
  function end() { box.scrollTop = box.scrollHeight; pinned = true; anchor = null; jump.hidden = true; jump.className = ""; }
  function hold() { box.scrollTop = box.scrollHeight; box.scrollTop = Math.min(box.scrollTop, anchor.offsetTop - 10); }
  ["wheel", "touchstart", "touchmove", "keydown"].forEach(function (n) {
    box.addEventListener(n, function () { touched = Date.now(); anchor = null; }, {passive: true});
  });
  box.addEventListener("scroll", function () {
    if (atEnd()) { pinned = true; jump.className = ""; } else if (Date.now() - touched < 2500) pinned = false;
    jump.hidden = pinned;
  }, {passive: true});
  var watch = new ResizeObserver(function () { if (anchor) hold(); else if (pinned) end(); });  // pictures arrive after the text; the keyboard comes and goes
  watch.observe(t); watch.observe(box);
  jump.addEventListener("click", end);
  setInterval(tick, 1000);
  function tick() {
    document.querySelectorAll("[data-since]").forEach(function (e) {
      var s = Math.max(0, Math.floor(Date.now() / 1000 - e.dataset.since));
      e.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2);
    });
  }
  return {
    end: end,
    free: function () { pinned = false; anchor = null; jump.hidden = atEnd(); },
    update: function (order, fresh, first) {  // what is on the page stays as it is, so a selection survives; only what changed is put in
      var toEnd = first || pinned, grew = false;
      order.forEach(function (key, i) {
        var e = document.getElementById(key);
        if (!e) { e = document.createElement("article"); e.id = key; grew = true; }
        if (key in fresh) {
          e.className = fresh[key][0]; e.innerHTML = fresh[key][1];
          e.querySelectorAll("img").forEach(function (img) {  // a picture that cannot be had is its name
            img.addEventListener("error", function () {
              var a = img.parentNode;
              a.innerHTML = filed(img.alt || "Picture");
              a.parentNode.className = "files";
            });
          });
        }
        if (t.children[i] !== e) t.insertBefore(e, t.children[i] || null);
      });
      while (t.children.length > order.length) t.lastChild.remove();
      tick();
      var mark = first && document.getElementById("new");
      if (mark) { anchor = mark; hold(); pinned = false; jump.hidden = atEnd(); }
      else if (toEnd) end();
      else if (grew) { jump.hidden = false; jump.className = "fresh"; }
    }
  };
})();

function openThread(conv, title, still) {
  if (S.screen == "chat" && S.conv != null) keep(reply);
  var from = (N.desktop || S.screen == "list") && S.query ? item(conv) : null, near = !!(from && from.near);
  var sought = near ? from.seek || "" : (N.desktop || S.screen == "list") ? S.query : "";  // opened from a search: its words are marked in the conversation
  seeking(false);
  S.conv = conv; S.thread = null; S.shown = {}; S.first = true; S.newAt = null; S.find = sought;
  S.soft = near;  // found by what it means: the passage is shown if it can be, and nothing is said if it cannot
  $("title").textContent = plain(title || "");
  scroll.update([], {}, false);
  reply.put(S.drafts[draftKey(conv)]);
  setScreen("chat", still);
  loadThread();
}
function loadThread() {
  if (S.conv == null || S.screen != "chat") return;
  var n = ++S.asked.thread, conv = S.conv;
  call("/pet-thread", {conv: conv}).then(function (r) {
    if (n != S.asked.thread || conv != S.conv || S.screen != "chat") return;
    reached(r.reached);
    if (r.error) {
      if (r.reached && !S.thread) { problem(r.error); closeThread(); }
      return;
    }
    var t = r.result;
    if (t.conv != conv) {  // something said on its own has become a conversation: what belonged to it moves along
      if (S.drafts[draftKey(conv)]) { S.drafts[draftKey(t.conv)] = S.drafts[draftKey(conv)]; delete S.drafts[draftKey(conv)]; saveDrafts(); }
      S.pending.forEach(function (p) { if (p.conv == conv) p.conv = t.conv; });
      if (S.awaiting[conv]) { delete S.awaiting[conv]; S.awaiting[t.conv] = 1; N.watch(String(t.conv)); }
      S.conv = t.conv;
      N.screen("chat", String(t.conv));
    }
    S.thread = t;
    if (S.awaiting[t.conv] && !t.working && !S.pending.some(function (p) { return p.conv == t.conv; })) {  // he is looking at the answer
      delete S.awaiting[t.conv];
      N.save("awaiting", JSON.stringify(S.awaiting));
    }
    $("title").textContent = plain(t.title);
    drawThread();
    if (S.again == conv || S.again == t.conv) { S.again = null; again(); }
  });
}
function lastAsk() {  // his last words in this conversation (a tapped answer is not an ask)
  return ((S.thread && S.thread.messages) || []).filter(function (m) { return HIM.indexOf(m.author) >= 0 && m.text && !/^\(/.test(m.text); }).pop();
}
function again() {  // "Ask again": those words, ready to send or change
  var mine = lastAsk();
  if (!mine || !reply.empty()) return;
  reply.put({text: mine.text.replace(/\s*\[file: [^\]]+\]/g, "").trim()});
  keep(reply);
  reply.ta.focus();
}
function closeThread() {
  if (S.conv != null) keep(reply);
  seeking(false);
  S.conv = null; S.thread = null;
  setScreen("list");
  S.drawn = null;
  loadList();
}
function attachment(ref, name) {
  if (PICTURES.test(name)) return '<div class="picture"><a data-act="open" data-ref="' + esc(ref) + '" data-name="' + esc(name) + '"><img src="/file/'
    + encodeURIComponent(ref) + "/" + encodeURIComponent(name) + '" alt="' + esc(named(name)) + '"></a></div>';
  return '<div class="files"><a data-act="open" data-ref="' + esc(ref) + '" data-name="' + esc(name) + '">' + filed(named(name)) + "</a></div>";
}
function message(m, cont, pending, answered) {
  var mine = HIM.indexOf(m.author) >= 0, text = m.text || "", when = moment(m.at), parts = [];
  if (!cont) parts.push("<header>" + clock(when) + "</header>");
  if (mine) {
    var files = [], shown = text.replace(/\s*\[file: ([^\]]+)\]/g, function (_, path) { files.push(path.split("/").pop()); return ""; }).trim()
      .replace(/^\(\w+, no caption\)$/, "");
    if (shown) parts.push('<div class="' + (m.tap ? "chose" : "said") + '">' + linked(shown) + "</div>");  // an answer he picked is that button, on his side
    (pending ? m.files || [] : []).forEach(function (f) {  // on their way: shown from where they are
      parts.push(f.picture ? '<div class="picture"><a><img src="/local/' + encodeURIComponent(f.id) + '" alt=""></a></div>'
        : '<div class="files"><a>' + filed(f.name) + "</a></div>");
    });
    if (!pending) files.forEach(function (name) { parts.push(attachment("inbox", name)); });
  } else {
    var failed = givenUp(text);
    if (failed) return ["mochi notice", '<details><summary><span class="bad">Gave up</span> · ' + clock(when) + (failed[1] ? " · " + esc(failed[1]) : "")
      + '</summary><div class="said">' + drawn(text) + "</div></details>"
      + (lastAsk() ? '<button class="plain" data-act="again">Ask again</button>' : "")];
    var until = "";
    if (text) parts.push('<div class="said">' + (m.parts || [{text: text}]).map(function (part) {
      if (part.card && part.card.until) until = part.card.until;
      return part.card ? card(part.card) : drawn(part.text);
    }).join("") + "</div>");
    if (m.attachment) parts.push(attachment(m.attachment, m.file));
    var held = answers.held && answers.held.sid == m.question, gone = m.question && S.going[m.question];
    if (m.question && (held || gone || !answered)) parts.push(pills({id: m.question, options: m.options, until: until}));
  }
  return [(mine ? "him" : "mochi") + (cont ? " cont" : "") + (pending ? " pending" : "") + (m.parts ? " thing" : ""), parts.join("")];
}
function drawThread() {
  var t = S.thread;
  if (!t || S.screen != "chat") return;
  var have = {}, order = [], now = {}, last = null;
  t.messages.forEach(function (m) { have[m.id] = 1; });
  S.pending = S.pending.filter(function (p) { if (p.conv == S.conv && have[p.id]) { forget(p); return false; } return true; });
  var waiting = S.pending.filter(function (p) { return p.conv == S.conv; });
  if (S.first) {  // where what he has not seen begins, kept there while this conversation is open
    S.newAt = null;
    for (var i = 1; i < t.messages.length; i++) if (t.messages[i]["new"]) { S.newAt = t.messages[i].id; break; }
  }
  t.messages.concat(waiting).forEach(function (m) {
    var when = moment(m.at), side = HIM.indexOf(m.author) >= 0, stamp = String(midnight(when).getTime()), key;
    if (!last || last[2] != stamp) {
      order.push(key = "day" + stamp); now[key] = ["day", esc(day(when))]; last = null;
    }
    if (m.id == S.newAt) {
      if (!last && order.length) delete now[order.pop()];  // the day just began above it: one line says both
      order.push("new"); now["new"] = ["new", last ? "New" : "New · " + esc(day(when))]; last = null;
    }
    order.push(key = "m" + String(m.id).replace(/\W/g, ""));
    now[key] = message(m, !!last && last[1] == side && when - last[0] < 300000, waiting.indexOf(m) >= 0, waiting.length > 0);
    last = [when, side, stamp];
  });
  var working = t.working || (waiting.length ? {since: waiting[0].at, model: null} : null);
  if (working) {
    order.push("working");
    now.working = ["working", '<span class="dots"><i></i><i></i><i></i></span><span class="doing">' + esc(working.doing || "Working")  // what the run is at, if it has said
      + '</span><span class="clock"><span data-since="' + Math.floor(moment(working.since) / 1000)
      + '"></span>' + (engine(working.model) ? " · " + engine(working.model) : "") + '</span><button class="plain" data-act="stop">Stop</button>'];
  }
  else if (t.back) {
    order.push("back");
    now.back = ["back", esc("↻ Mochi returns " + t.back.when + " · " + t.back.line)];
  }
  var fresh = {}, changed = false;
  order.forEach(function (k) { if (!S.shown[k] || S.shown[k][0] != now[k][0] || S.shown[k][1] != now[k][1]) { fresh[k] = now[k]; changed = true; } });
  changed = changed || Object.keys(S.shown).length != order.length;
  S.shown = now;
  scroll.update(order, fresh, S.first);
  drain();
  var first = S.first;
  S.first = false;
  if (S.find && (changed || first)) {
    if (first) { seeking(true, S.find); }
    seek(!first);
    if (S.soft && first && !S.hits.length) seeking(false);
  }
}
function redraw() { drawList(); drawThread(); }

// ---- finding words in the conversation

function seeking(on, words) {
  $("bar-chat").hidden = on; $("bar-seek").hidden = !on;
  if (on) { $("f").value = words || ""; if (!words) $("f").focus(); }
  else { S.find = ""; S.hits = []; if (window.CSS && CSS.highlights) CSS.highlights.clear(); $("f-count").textContent = ""; }
}
function seek(again) {
  if (!(window.CSS && CSS.highlights)) return;
  var q = S.find.trim().toLowerCase(), walker = document.createTreeWalker($("t"), NodeFilter.SHOW_TEXT), node;
  CSS.highlights.clear();
  S.hits = [];
  while (q && (node = walker.nextNode())) {
    var text = node.data.toLowerCase(), at = -1;
    while ((at = text.indexOf(q, at + 1)) >= 0) {
      var r = new Range();
      r.setStart(node, at); r.setEnd(node, at + q.length);
      S.hits.push(r);
    }
  }
  $("b-seek-up").hidden = $("b-seek-down").hidden = S.hits.length < 2;
  if (!S.hits.length) { $("f-count").textContent = q ? "None" : ""; return; }
  CSS.highlights.set("found", new Highlight(...S.hits));
  S.hit = again ? Math.min(S.hit, S.hits.length - 1) : S.hits.length - 1;  // the latest mention first
  showHit(!again);
}
function showHit(move) {
  var r = S.hits[S.hit];
  if (!r) return;
  CSS.highlights.set("found-now", new Highlight(r));
  $("f-count").textContent = (S.hit + 1) + " of " + S.hits.length;
  if (!move) return;
  var e = r.startContainer.parentElement, closed = e.closest("details:not([open])");
  if (closed) closed.open = true;
  scroll.free();
  e.scrollIntoView({block: "center"});
}

// ---- his fingers

document.addEventListener("click", function (e) {
  if (Date.now() - S.menuAt < 500) return;  // the long press that opened a menu is not also a tap
  var s = e.target.closest("[data-sheet]");
  if (s) { var it = S.sheet && S.sheet[+s.dataset.sheet]; closeSheet(); if (it) it.act(); return; }
  var a = e.target.closest("[data-act]"), link = e.target.closest("a[href]");
  if (link && (!a || !link.contains(a))) {  // a link in what was said: out to the browser, never inside this page
    e.preventDefault();
    var href = link.getAttribute("href") || "";
    if (/^(https?|mailto|tel|geo):/i.test(href)) N.link(href);
    return;
  }
  if (!a) return;
  var d = a.dataset;
  switch (d.act) {
    case "thread": openThread(/^-?\d+$/.test(d.conv) ? +d.conv : d.conv, (item(d.conv) || {}).title); break;
    case "answer": answer(/^\d+$/.test(d.sid) ? +d.sid : d.sid, d.choice); break;
    case "undo": undo(); break;
    case "open": N.open(d.ref, d.name); break;
    case "copy": N.copy(d.text); toast("Copied"); break;
    case "stop": stop(S.conv); break;
    case "again": again(); break;
    case "dismiss": dismiss(); break;
    case "ahead": showAhead(); break;
    case "pick": N.haptic(); showAhead(S.picked == d.id ? null : d.id); break;
    case "ahead-open": closeSheet(); openThread(+d.conv, (aheadItem(S.picked) || {}).name); break;
    case "ahead-say":
      var about = aheadItem(d.id);
      closeSheet();
      if (S.screen != "list") closeThread();
      ask.about = about; ask.changed(); ask.ta.focus();
      break;
    case "desktop":
      pig.cheer();
      sheet("Mochi on the desktop", [
        {label: "New chat", icon: ICON.plus, act: function () { $("new-chat").click(); }},
        {label: "Search conversations", icon: ICON.search, act: function () { searching(true); }},
        {label: "What Mochi returns to", icon: ICON.again, act: function () { showAhead(); }}
      ]);
      break;
    case "phone": pig.cheer(); look(); showPhone(); break;
    case "amiss": var lost = amiss(); if (lost.length == 1) N.fix(lost[0].key); else showPhone(); break;
    case "fix": closeSheet(); N.fix(d.key); break;
  }
});
document.addEventListener("contextmenu", function (e) {
  var r = e.target.closest(".row[data-conv]");
  if (!r) return;  // in a conversation a long press selects text, as everywhere
  e.preventDefault();
  S.menuAt = Date.now();
  N.haptic();
  rowMenu(r.dataset.conv);
});
$("shade").addEventListener("click", closeSheet);
$("b-find").innerHTML = ICON.search; $("b-search-back").innerHTML = $("b-back").innerHTML = $("b-seek-back").innerHTML = ICON.back;
$("b-search-clear").innerHTML = ICON.x; $("b-more").innerHTML = ICON.more; $("b-seek-up").innerHTML = ICON.prev; $("b-seek-down").innerHTML = ICON.next;
$("jump").innerHTML = ICON.down;
$("b-find").addEventListener("click", function () { searching(true); });
$("b-search-back").addEventListener("click", function () { searching(false); });
$("b-search-clear").addEventListener("click", function () { $("q").value = ""; find(""); $("q").focus(); });
$("q").addEventListener("input", function () { find(this.value); });
$("q").addEventListener("keydown", function (e) { if (e.key == "Enter") this.blur(); });
$("b-back").addEventListener("click", closeThread);
$("b-more").addEventListener("click", function () {
  var conv = S.conv, t = S.thread;
  sheet($("title").textContent, [
    {label: "Find in this conversation", icon: ICON.search, act: function () { seeking(true); }},
    t && t.working && {label: "Stop", icon: ICON.stop, act: function () { stop(conv); }}
  ]);
});
$("b-seek-back").addEventListener("click", function () { seeking(false); });
$("f").addEventListener("input", function () { S.find = this.value; seek(false); });
$("f").addEventListener("keydown", function (e) { if (e.key == "Enter") this.blur(); });
$("b-seek-up").addEventListener("click", function () { S.hit = (S.hit - 1 + S.hits.length) % S.hits.length; showHit(true); });
$("b-seek-down").addEventListener("click", function () { S.hit = (S.hit + 1) % S.hits.length; showHit(true); });

// ---- what the app around the page says to it

app.back = function () {  // the phone's Back: the nearest thing closes; from the list, the app
  if (S.sheet) closeSheet();
  else if (S.screen == "chat" && !$("bar-seek").hidden) seeking(false);
  else if (S.screen == "chat") closeThread();
  else if (!$("bar-search").hidden) searching(false);
  else N.exit();
};
app.attached = function (key, files) {  // what he picked, photographed or shared: [{id, name, size, picture}]
  var c = key == "reply" ? reply : ask;
  c.files = c.files.concat(files || []);
  c.changed();
};
app.shared = function (text, files) {  // handed over from another app: a new ask, ready to send or add to
  closeSheet();
  if (S.screen == "chat") closeThread();
  var d = ask.draft();
  d.text = [d.text.trim(), (text || "").trim()].filter(Boolean).join("\n");
  d.files = d.files.concat(files || []);
  d.retry = null;
  ask.put(d);
  keep(ask);
  ask.ta.focus();
};
app.open = function (conv, title) {  // from a notification
  closeSheet();
  if (N.desktop && !$("bar-search").hidden) searching(false);
  if (S.screen == "chat" && S.conv == conv) { seeking(false); return loadThread(); }
  openThread(conv, title || (item(conv) || {}).title || "", true);
};
app.resume = function () {  // also the way back from Android's settings: what was put back is no longer amiss
  S.active = true; S.drawn = null;
  look();
  if (!$("sheet").hidden && $("sheet").querySelector(".phone")) showPhone();
  drawList(); loadList(); loadThread();
};
app.poke = function () {  // the brain told the phone something changed: draw it now, not at the next look
  if (!S.active || !N.linked()) return;
  loadList();
  if (S.screen != "list") loadThread();
};
app.pause = function () {
  S.active = false;
  dressPig();
  deliver();  // an answer still held goes now: he has left
  if (S.screen == "chat" && S.conv != null) keep(reply);
  saveDrafts();
};
app.theme = function (vars) {
  var r = document.documentElement.style;
  if (vars.scheme) r.colorScheme = vars.scheme;
  ["fg", "bg", "muted", "line", "soft", "tint", "accent", "on-accent", "link", "danger"].forEach(function (k) {
    if (k in vars) r.setProperty("--" + k, vars[k]);
  });
};

addEventListener("scroll", function () { if (scrollX || scrollY) scrollTo(0, 0); });  // the page itself never moves; its two lists do

// ---- desktop: the same conversations, with a persistent sidebar on wide screens
function markCurrent() {
  $("rows").querySelectorAll(".row[data-conv]").forEach(function (row) {
    var title = row.querySelector(".top");
    title.setAttribute("role", "button");
    title.tabIndex = 0;
    row.setAttribute("aria-current", String(row.dataset.conv == S.conv));
  });
}
function startDesktop() {
  var who = document.querySelector(".who");
  who.dataset.act = "desktop";
  who.setAttribute("aria-label", "Mochi desktop menu");
  var newChat = $("new-chat");
  newChat.hidden = false;
  $("examples").hidden = false;
  newChat.addEventListener("click", function () {
    if (!$("bar-search").hidden) searching(false);
    closeThread();
    ask.ta.focus();
  });
  document.querySelectorAll("#examples button").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!$("bar-search").hidden) searching(false);
      ask.put({text: button.textContent});
      keep(ask);
      ask.ta.focus();
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.isComposing) return;
    if (e.key == "Escape") {
      if (!S.sheet && !$("bar-search").hidden && $("bar-seek").hidden) searching(false);
      else app.back();
    } else if (e.target.matches(".row[data-conv] .top, [data-act=pick]") && (e.key == "Enter" || e.key == " ")) {
      e.preventDefault();
      e.target.click();
    }
  });
  app.open(11);
}

// ---- start

ask = new Composer($("ask"), "Ask Mochi…", "ask", send);
reply = new Composer($("reply"), "Reply…", "reply", send);
try {
  var kept = JSON.parse(N.load("drafts") || "{}");
  Object.keys(kept).forEach(function (k) { S.drafts[k] = {text: kept[k].text, files: [], retry: null, model: kept[k].model || "auto"}; });
  ask.put(S.drafts["new"]);
} catch (e) { }
try { S.awaiting = JSON.parse(N.load("awaiting") || "{}"); } catch (e) { }
try { app.theme(JSON.parse(N.theme() || "{}")); } catch (e) { }
look();
setScreen("list", true);
if (N.desktop) startDesktop();
loadList();
setInterval(function () {
  if (!S.active || !N.linked()) return;
  if (S.screen == "list" || N.desktop || ++app.beat % 5 == 0) loadList();
  if (S.screen == "chat") loadThread();
}, 3000);
app.beat = 0;
setInterval(function () { if (S.active && S.screen == "list") drawList(); }, 30000);  // "3 min" grows old
N.ready();
})();
