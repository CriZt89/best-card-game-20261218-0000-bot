// HUD fragments: top bar, status chips, card faces, log panel.
window.ET = window.ET || {};
ET.esc = function (s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};
ET.hpBar = function (hp, maxHp, cls) {
  var pct = Math.max(0, Math.min(100, Math.round(hp / Math.max(1, maxHp) * 100)));
  var color = pct > 50 ? "#7ee081" : pct > 25 ? "#ffd166" : "#ff6b6b";
  return '<div class="hpbar ' + (cls || "") + '"><div class="hpfill" style="width:' + pct +
    '%;background:' + color + '"></div><span class="hptext">❤️ ' + hp + " / " + maxHp + "</span></div>";
};
ET.statusChips = function (statuses) {
  var out = [];
  for (var key in ET.STATUS_INFO) {
    var v = statuses[key];
    if (v > 0) {
      var info = ET.STATUS_INFO[key];
      out.push('<span class="chip" title="' + ET.esc(info.name + ": " + info.desc) + '">' +
        info.icon + " " + v + "</span>");
    }
  }
  return out.length ? '<div class="chips">' + out.join("") + "</div>" : '<div class="chips empty">—</div>';
};
ET.topBar = function (G) {
  var relics = G.relics.map(function (id) {
    var r = ET.relicById(id);
    return '<span class="relic-icon" title="' + ET.esc(r.name + " — " + r.text) + '">' + r.icon + "</span>";
  }).join("");
  return '<header class="topbar">' +
    '<div class="brand">🔥 EMBERTHRONE DUEL</div>' +
    '<div class="topstats">' +
      "<span>❤️ <b>" + G.hp + "/" + G.maxHp + "</b></span>" +
      "<span>🪙 <b>" + G.gold + "</b></span>" +
      "<span>⭐ Score <b>" + G.score + "</b></span>" +
      "<span>🂠 Deck <b>" + G.deck.length + "</b></span>" +
      "<span>" + ET.ACT_NAMES[G.act] + "</span>" +
      '<span class="relics">' + relics + "</span>" +
    "</div>" +
    '<div class="topbtns">' +
      '<button data-action="deck">Deck</button>' +
      '<button data-action="howto">How to Play</button>' +
      '<button data-action="settings">⚙️</button>' +
      '<button data-action="pause">⏸ Pause</button>' +
    "</div></header>";
};
ET.cardFace = function (G, id, opts) {
  opts = opts || {};
  var card = ET.cardInstance(G, id);
  var fam = ET.FAMILIES[card.fam];
  var afford = opts.energy === undefined || card.cost <= opts.energy;
  var classes = "card fam-" + card.fam + (opts.selected ? " selected" : "") +
    (afford ? "" : " unaffordable") + (opts.small ? " small" : "");
  var keyHint = opts.keyHint ? '<span class="keyhint">' + opts.keyHint + "</span>" : "";
  var price = opts.price !== undefined ? '<div class="card-price">🪙 ' + opts.price + "</div>" : "";
  var attrs = opts.action ? ' data-action="' + opts.action + '" data-index="' + (opts.index || 0) + '"' : "";
  return '<div class="' + classes + '"' + attrs + ' style="--fam:' + fam.color + ";--famd:" + fam.dark + '">' +
    '<div class="card-top"><span class="cost">' + card.cost + "</span>" +
      '<span class="card-name">' + ET.esc(card.name) + "</span>" + keyHint + "</div>" +
    '<div class="card-art">' + card.art + '<span class="fam-icon">' + fam.icon + "</span></div>" +
    '<div class="card-type" style="color:' + ET.RARITY_COLOR[card.rarity] + '">' +
      card.type + " · " + card.rarity + " · " + fam.name + "</div>" +
    '<div class="card-text">' + ET.esc(card.text) + "</div>" + price + "</div>";
};
ET.logPanel = function (G) {
  var lines = G.log.slice(-9).map(function (l) { return "<div>" + ET.esc(l) + "</div>"; }).join("");
  return '<aside class="logpanel"><h3>📜 Combat Log</h3>' + (lines || "<div>The duel awaits…</div>") + "</aside>";
};
ET.floatersHtml = function (G, target) {
  return G.floaters.filter(function (f) { return f.target === target; })
    .map(function (f) { return '<div class="floater ' + f.cls + '">' + ET.esc(f.text) + "</div>"; }).join("");
};
ET.statsGrid = function (G) {
  var s = G.stats;
  var rows = [
    ["⭐ Final Score", G.score], ["⚔️ Battles Won", s.wins + " / " + s.battles],
    ["💀 Elites Slain", s.elites], ["🂠 Cards Played", s.cardsPlayed],
    ["💥 Damage Dealt", s.damageDealt], ["🩹 Damage Taken", s.damageTaken],
    ["🔨 Best Hit", s.bestHit], ["🪙 Gold Earned", s.goldEarned],
    ["🔁 Turns Taken", s.turns], ["🃏 Deck Size", G.deck.length],
    ["✨ Relics", G.relics.length], ["🌋 Act Reached", G.act + " / 3"]
  ];
  return '<div class="statsgrid">' + rows.map(function (r) {
    return '<div class="stat"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>";
  }).join("") + "</div>";
};
