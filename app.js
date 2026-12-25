const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

async function main() {
  const data = await (await fetch("data.json", { cache: "no-store" })).json();

  $("ip-value").textContent = data.ip || "Kommt zum Start";
  $("ver").textContent = data.version || "–";
  $("cta").href = $("cta2").href = data.signup;
  if (data.donate) $("donate").href = data.donate; else $("spenden").remove();
  if (!data.ip) { $("ip").disabled = true; $("ip-copy").textContent = "Server noch nicht online"; }
  else $("ip").onclick = async () => {
    try { await navigator.clipboard.writeText(data.ip); $("ip-copy").textContent = "Kopiert"; }
    catch { $("ip-copy").textContent = "Bitte markieren und kopieren"; }
    setTimeout(() => ($("ip-copy").textContent = "Klicken zum Kopieren"), 2000);
  };

  // https pages may not frame http: embed only when the map has https, else a big link card
  const map = $("map-box");
  if (!data.bluemap) {
    map.classList.add("map-link");
    const b = el("div", "map-big");
    b.append(el("strong", null, "Karte kommt zum Start"), el("span", null, "Die Live-Karte der ganzen Welt geht zusammen mit dem Server online."));
    map.append(b);
  } else if (data.bluemap.startsWith("https://")) {
    const f = el("iframe"); f.src = data.bluemap; f.title = "BlueMap Live-Karte"; f.loading = "lazy";
    map.append(f);
    const a = el("a", "map-open", "Im Vollbild öffnen →"); a.href = data.bluemap; a.target = "_blank"; a.rel = "noopener";
    map.append(a);
  } else {
    map.classList.add("map-link");
    const a = el("a", "map-big"); a.href = data.bluemap; a.target = "_blank"; a.rel = "noopener";
    a.append(el("strong", null, "Karte öffnen →"), el("span", null, "Die ganze Welt in 3D, live aktualisiert. Schau, wer wo baut."));
    map.append(a);
  }

  const list = $("news-list");
  for (const n of data.announcements || []) {
    const c = el("article", "card post");
    c.append(el("time", null, new Date(n.date + "T12:00").toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })), el("h3", null, n.title), el("p", null, n.text));
    list.append(c);
  }
  if (!list.children.length) list.append(el("p", "muted", "Noch keine Neuigkeiten."));

  const mp = $("modpack"), m = data.modpack || {};
  if (m.required) mp.append(el("p", "req", m.required));
  if (m.voicechat) {
    const v = el("a", "link", "Simple Voice Chat holen →"); v.href = m.voicechat; v.target = "_blank"; v.rel = "noopener";
    mp.append(v);
  }
  if (m.note) mp.append(el("p", null, m.note));
  if (m.url) {
    const sub = `${m.version ? "Version " + m.version + " · " : ""}.mrpack für die Modrinth App ↓`;
    const a = el("a", "cta mp-dl", m.name || "Modpack"); a.href = m.url;
    a.append(el("span", null, sub));
    mp.prepend(a);
    const h = $("cta-mp"); h.href = m.url; $("cta-mp-sub").textContent = sub; h.hidden = false;
  }

  const br = $("bedrock"), b = data.bedrock || {};
  const host = data.ip ? data.ip.split(":")[0] : "";
  const g = el("div", "bedrock");
  g.style.gridTemplateColumns = "repeat(auto-fit, minmax(200px, 1fr))";
  const col = (t, ...ps) => { const d = el("div"); d.append(el("h4", null, t), ...ps.map((x) => el("p", null, x))); return d; };
  g.append(
    col("Handy, Tablet, Windows", "Spielen → Server → Server hinzufügen.",
      host ? `Adresse: ${host}   Port: ${b.port}` : "Adresse und Port stehen hier zum Start."),
    col("Xbox, PlayStation, Switch", b.friend ? `Füge „${b.friend}“ als Freund hinzu.` : "Füge unseren Server-Account als Freund hinzu (Name steht hier bald).",
      "Dann unter Spielen → Freunde den Server antippen und beitreten."),
    col("Whitelist", "Gib bei der Anmeldung deinen Xbox-Gamertag an, nicht den Java-Namen.",
      "Im Spiel heißt du dann mit Punkt davor, z. B. .Steve. Kein Mod nötig."),
    col("Voice Chat", "Geht über Discord: Tritt unserem Discord bei und gib im Spiel /dvc start ein.", "Dann hörst du die anderen in der Nähe und sie dich.", "Wichtig: Discord am Handy oder PC benutzen, nicht auf der Konsole. Über Konsolen-Discord klingt deine Stimme verzerrt."));
  br.append(g);

  const rl = $("rules"), r = data.rules || {};
  if (r.text) rl.append(el("p", "rules-main", r.text));
  if (r.admin) rl.append(el("p", null, r.admin));
  const dc = () => { const a = el("a", "link", "Zum Discord →"); a.href = data.discord; a.target = "_blank"; a.rel = "noopener"; return a; };
  if (data.discord) { rl.append(dc()); br.append(dc()); const n = $("nav-discord"); n.href = data.discord; n.hidden = false; }
  if (r.dims) {
    const ul = el("ul", "cmds");
    for (const [n, at] of r.dims) {
      const d = new Date(at), li = el("li");
      li.append(el("code", null, n), el("span", null, (d > new Date() ? "öffnet " : "offen seit ") + d.toLocaleString("de-DE", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr"));
      ul.append(li);
    }
    rl.append(ul);
  }
  if (r.commands) {
    const ul = el("ul", "cmds");
    for (const [c, d] of r.commands) { const li = el("li"); li.append(el("code", null, c), el("span", null, d)); ul.append(li); }
    rl.append(ul);
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((s) => io.observe(s));

  if (data.events) events(data.events);
  if (data.stats) stats(data.stats);
  // Countdown chain: start, then each dimension from rules.dims
  const evs = [["Start in", data.launch], ...((data.rules || {}).dims || []).map(([n, at]) => [`${n} öffnet in`, at])].filter((e) => e[1]);
  if (evs.length) countdown(evs.map(([l, at]) => [l, new Date(at)]));
  if (!data.ip) { $("status-text").textContent = "Server startet bald"; return; }
  status(data);
  setInterval(() => status(data), 60000);
}

function countdown(evs) {
  const box = $("launch"), clock = $("launch-clock");
  const unit = (n, l) => `<span><b>${String(n).padStart(2, "0")}</b><small>${l}</small></span>`;
  let cur = null;
  const tick = () => {
    const next = evs.find(([, at]) => at > Date.now());
    if (!next) { box.hidden = true; clearInterval(t); return; }
    const [label, at] = next;
    if (next !== cur) {
      cur = next;
      box.querySelector(".launch-label").textContent = label;
      $("launch-date").textContent = at.toLocaleString("de-DE", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr";
    }
    const s = Math.floor((at - Date.now()) / 1000);
    clock.innerHTML = unit(Math.floor(s / 86400), "Tage") + unit(Math.floor(s / 3600) % 24, "Std") + unit(Math.floor(s / 60) % 60, "Min") + unit(s % 60, "Sek");
  };
  box.hidden = false;
  const t = setInterval(tick, 1000);
  tick();
}

const STAT_TABS = [
  ["deaths", "Tode", "☠"], ["hours", "Spielzeit", "Std"], ["mob_kills", "Mob-Kills", "Kills"],
  ["player_kills", "PvP-Kills", "Kills"], ["mined", "Abgebaut", "Blöcke"], ["km", "Unterwegs", "km"], ["jumps", "Sprünge", ""],
];

async function stats(url) {
  let d;
  try { d = await (await fetch(url, { cache: "no-store" })).json(); } catch { return; }
  if (!d.players?.length) return;
  const tabs = $("stat-tabs"), board = $("stat-board"), more = $("stat-more"), TOP = 10;
  let open = false, current;
  const show = (key, unit, btn) => {
    current = [key, unit, btn];
    for (const b of tabs.children) b.setAttribute("aria-selected", b === btn);
    const rows = [...d.players].sort((a, b) => b[key] - a[key]).slice(0, open ? undefined : TOP);
    board.replaceChildren(...rows.map((p) => {
      const li = el("li"), img = el("img");
      img.src = `https://mc-heads.net/avatar/${encodeURIComponent(p.uuid)}/32`; img.alt = ""; img.width = img.height = 32;
      li.append(img, el("span", "who", p.name), el("b", null, `${p[key].toLocaleString("de-DE")} ${unit}`.trim()));
      return li;
    }));
  };
  for (const [key, label, unit] of STAT_TABS) {
    const b = el("button", null, label); b.type = "button"; b.setAttribute("role", "tab");
    b.onclick = () => show(key, unit, b);
    tabs.append(b);
  }
  const label = () => { more.textContent = open ? "Weniger anzeigen" : `Alle ${d.players.length} anzeigen`; more.setAttribute("aria-expanded", open); };
  more.onclick = () => { open = !open; label(); show(...current); };
  more.hidden = d.players.length <= TOP;
  label();
  tabs.firstChild.click();
  $("stat-note").textContent = "Stand: " + new Date(d.updated * 1000).toLocaleString("de-DE", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr · wird stündlich aktualisiert";
  $("statistik").hidden = false;
}

async function events(url) {
  let d;
  try { d = await (await fetch(url, { cache: "no-store" })).json(); } catch { return; }
  if (!Array.isArray(d.events)) return;
  const list = $("event-list"), left = (ms) => {
    const m = Math.ceil(ms / 60000);
    if (m <= 0) return "läuft gerade";
    if (m < 60) return `in ${m} Min`;
    if (m < 2880) return `in ${Math.floor(m / 60)} Std ${m % 60} Min`;
    return `in ${Math.floor(m / 1440)} Tagen`;
  };
  const show = () => {
    const now = Date.now(), open = d.events.filter((e) => now < e.at + 3600000); // a started event stays for one hour, like in the game
    list.replaceChildren(...open.map((e) => {
      const c = el("article", "card post");
      c.append(el("time", null, new Date(e.at).toLocaleString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr"),
        el("h3", null, e.title), el("p", null, `${left(e.at - now)} · von ${e.by}`));
      return c;
    }));
    if (!open.length) list.append(el("p", "muted", "Gerade ist kein Event geplant."));
  };
  show();
  setInterval(show, 30000);
  $("events").hidden = false;
}

async function status(data) {
  const box = $("status"), txt = $("status-text"), ul = $("players");
  try {
    const s = await (await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(data.ip)}`)).json();
    box.classList.toggle("on", !!s.online);
    box.classList.toggle("off", !s.online);
    if (!s.online) { txt.textContent = "Server offline"; ul.replaceChildren(); return; }
    const p = s.players || {};
    txt.textContent = `Online · ${p.online ?? 0} von ${p.max ?? "?"} Spielern`;
    ul.replaceChildren(...(p.list || []).map((pl) => {
      const li = el("li"), img = el("img");
      img.src = `https://mc-heads.net/avatar/${encodeURIComponent(pl.uuid || pl.name)}/32`; img.alt = ""; img.width = img.height = 32;
      li.append(img, el("span", null, pl.name));
      return li;
    }));
    // Geyser hides Bedrock players from the server-list sample, so only their count is known.
    const hidden = (p.online ?? 0) - (p.list || []).length;
    if (hidden > 0) ul.append(el("li", "more", `+ ${hidden} weitere${hidden > 1 ? "" : "r"} (Bedrock)`));
  } catch {
    txt.textContent = "Status gerade nicht abrufbar";
  }
}

main();
