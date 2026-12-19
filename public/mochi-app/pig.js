window.wardrobe = {cell:128,cols:8,idle:40,work:24,cheer:24,cheerSeconds:2,total:232,activities:{busy:40,mail:88,plan:112,read:136,check:160,ask:184,dream:208,},hours:3,dates:[
[101,false,['bobble-hat','christmas-hat','forest-vest']],
[107,false,['bobble-hat','forest-vest']],
[229,false,['forest-vest']],
[401,false,['plain']],
[922,false,['autumn-scarf']],
[1001,false,['autumn-scarf','forest-vest']],
[1015,false,['autumn-scarf','sou-wester','forest-vest']],
[1024,true,['witch-hat','pumpkin-hat','devil-horns','ghost-hat','wizard-hat','candy-hat','skull-hat','cauldron-hat']],
[1102,false,['pirate-eye-patch','pirate-dreadlocks','pirate-cook','pirate-captain','pirate-bandana','pirate-navigator','ghost-captain','parrot-pirate','autumn-scarf','sou-wester','forest-vest']],
[1121,false,['bobble-hat','sou-wester','forest-vest']],
[1201,false,['bobble-hat','christmas-hat','sou-wester','forest-vest']],
[1216,false,['bobble-hat','christmas-hat','forest-vest']],
]};
// The same wardrobe rotation as wardrobe::today, using local noon for the day number.
function costumeAt(now, w) {
  var md = (now.getMonth() + 1) * 100 + now.getDate(), row = w.dates[0];
  for (var entry of w.dates) {
    if (entry[0] > md) break;
    row = entry;
  }
  var day = Math.floor(new Date(now).setHours(12, 0, 0, 0) / 86400000);
  if (row[1]) day += Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / (3600000 * w.hours));
  return row[2][day % row[2].length];
}

// Use the same priority in the recording on the public page. No conversation
// text, names or tool descriptions are needed by the animation.
function pigScene(list) {
  var rows = (list && list.groups || []).flatMap(function (g) { return g.items; });
  if (rows.some(function (it) { return it.question; })) return "ask";
  if (list && list.activity) return list.activity;
  if (rows.some(function (it) { return it.working; })) return "busy";
  return rows.some(function (it) { return it.new; }) ? "mail" : "";
}

function phonePig(canvas, w, root) {
  var ctx = canvas.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)");
  var active = false, working = 0, cheering = false, start = 0, timer, costume, atlas;
  function paint() {
    clearTimeout(timer);
    if (!active || document.hidden || !atlas) return;
    var elapsed = performance.now() - start;
    if (cheering && (still.matches || elapsed >= w.cheerSeconds * 1000)) {
      cheering = false;
      start = performance.now();
      elapsed = 0;
    }
    var first = cheering ? w.idle + w.work : working;
    var count = cheering ? w.cheer : working ? w.work : w.idle;
    var ms = cheering ? w.cheerSeconds * 1000 / count : working ? 1000/12 : 100;
    var n = first + (still.matches ? 0 : Math.floor(elapsed / ms) % count);
    ctx.clearRect(0, 0, w.cell, w.cell);
    ctx.drawImage(atlas, n % w.cols * w.cell, Math.floor(n / w.cols) * w.cell, w.cell, w.cell,
                  0, 0, w.cell, w.cell);
    canvas.hidden = false;
    canvas.previousElementSibling.hidden = true;
    if (!still.matches) timer = setTimeout(paint, Math.ceil(ms - elapsed % ms));
  }
  function update(visible, scene) {
    var busy = scene && w ? (Object.hasOwn(w.activities, scene) ? w.activities[scene] : w.idle) : 0;
    if (active !== visible || (!cheering && working !== busy)) start = performance.now();
    active = visible;
    working = busy;
    if (!active) cheering = false;
    if (active && w) {
      var name = costumeAt(new Date(), w);
      if (costume !== name) {
        costume = name;
        var img = new Image();
        img.onload = function () {
          if (costume !== name) return;
          atlas = img;
          canvas.width = canvas.height = w.cell;
          paint();
        };
        img.onerror = function () { if (costume === name) costume = null; };
        img.src = (root || "") + "pig-" + name + ".webp";
      }
    }
    paint();
  }
  document.addEventListener("visibilitychange", paint);
  still.addEventListener("change", paint);
  function destroy() {
    active = false;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", paint);
    still.removeEventListener("change", paint);
  }
  return {update: update, destroy: destroy, cheer: function () { cheering = true; start = performance.now(); paint(); }};
}
