// All screens rendered from real game state.
window.ET = window.ET || {};
ET.render = function (G) {
  var root = document.getElementById("app");
  if (!root) return;
  var html = "";
  switch (G.screen) {
    case "title": html = ET.screenTitle(G); break;
    case "map": html = ET.topBar(G) + ET.screenMap(G); break;
    case "battle": html = ET.topBar(G) + ET.screenBattle(G); break;
    case "draft": html = ET.topBar(G) + ET.screenDraft(G); break;
    case "shop": html = ET.topBar(G) + ET.screenShop(G); break;
    case "rest": html = ET.topBar(G) + ET.screenRest(G); break;
    case "event": html = ET.topBar(G) + ET.screenEvent(G); break;
    case "victory": html = ET.screenEnd(G, true); break;
    case "defeat": html = ET.screenEnd(G, false); break;
    default: html = ET.screenTitle(G);
  }
  if (G.overlay) html += ET.overlayHtml(G);
  root.innerHTML = html;
  var log = root.querySelector(".logpanel");
  if (log) log.scrollTop = log.scrollHeight;
};
ET.screenTitle = function (G) {
  var save = ET.loadRun();
  var diffs = Object.keys(ET.DIFFICULTIES).map(function (key) {
    var d = ET.DIFFICULTIES[key];
    return '<button class="diff' + (G.difficulty === key ? " chosen" : "") +
      '" data-action="difficulty" data-index="' + key + '"><b>' + d.name + "</b><small>" + d.desc + "</small></button>";
  }).join("");
  var fams = Object.keys(ET.FAMILIES).map(function (key) {
    var f = ET.FAMILIES[key];
    return '<div class="famcard" style="--fam:' + f.color + '"><span>' + f.icon + "</span><b>" +
      f.name + "</b><small>" + f.blurb + "</small></div>";
  }).join("");
  var showcase = ["worldfire", "heart_of_winter", "worldtree_wrath", "event_horizon"].map(function (id) {
    return ET.cardFace(G, id, { small: true });
  }).join("");
  return '<main class="title-screen">' +
    '<div class="title-flames">🔥 ❄️ 🌿 🌑</div>' +
    "<h1>EMBERTHRONE<br>DUEL</h1>" +
    '<p class="tagline">A card-duel roguelite across three burning acts.<br>' +
    "40 cards · 4 families · 12 foes · 1 throne.</p>" +
    '<div class="diffrow">' + diffs + "</div>" +
    '<div class="titlemenu">' +
      '<button class="big primary" data-action="new-run">⚔️ New Run</button>' +
      (save ? '<button class="big" data-action="continue">▶ Continue (Act ' + save.act + ", ❤️ " + save.hp + ")</button>" : "") +
      '<button class="big" data-action="howto">📖 How to Play</button>' +
      '<button class="big" data-action="settings">⚙️ Settings</button>' +
    "</div>" +
    '<div class="famrow">' + fams + "</div>" +
    '<div class="showcase">' + showcase + "</div>" +
    '<p class="seedline">Seed ' + G.seed + " · Difficulty " + ET.DIFFICULTIES[G.difficulty].name +
    " · Keys: 1–9 select · Enter play · E end turn · Esc pause</p></main>";
};
ET.screenMap = function (G) {
  var available = ET.availableNodes(G);
  var rowsHtml = G.map.map(function (row, r) {
    var nodes = row.map(function (node) {
      var info = ET.NODE_INFO[node.type];
      var isAvail = available.indexOf(node) >= 0;
      var cls = "node node-" + node.type + (node.done ? " done" : "") + (isAvail ? " available" : " locked");
      var action = isAvail ? ' data-action="node" data-index="' + node.id + '"' : "";
      return '<button class="' + cls + '"' + action + (isAvail ? "" : " disabled") + ">" +
        '<span class="node-icon">' + info.icon + "</span><span>" + info.name + "</span></button>";
    }).join('<span class="path-dots">· · ·</span>');
    return '<div class="maprow' + (r === G.row + 1 ? " current" : "") + '">' + nodes + "</div>";
  }).join('<div class="map-connector">│</div>');
  return '<main class="map-screen"><h2>' + ET.ACT_NAMES[G.act] + "</h2>" +
    '<p class="flavor">' + ET.ACT_FLAVOR[G.act] + "</p>" +
    (G.message ? '<div class="message">' + ET.esc(G.message) + "</div>" : "") +
    '<p class="hint">Choose your next node. Elites guard relics; rest before the summit.</p>' +
    '<div class="mapboard">' + rowsHtml + "</div>" +
    '<div class="map-legend">' + Object.keys(ET.NODE_INFO).map(function (k) {
      return "<span>" + ET.NODE_INFO[k].icon + " " + ET.NODE_INFO[k].name + "</span>";
    }).join("") + "</div></main>";
};
ET.screenBattle = function (G) {
  var B = G.battle, e = B.enemy;
  var intent = ET.currentIntent(G);
  var backs = "";
  for (var i = 0; i < e.handBacks; i++) backs += '<div class="cardback">🔥</div>';
  var hand = B.hand.map(function (id, idx) {
    return ET.cardFace(G, id, { action: "select-card", index: idx, energy: B.energy,
      selected: G.selectedCard === idx, keyHint: idx + 1 });
  }).join("");
  var selected = G.selectedCard >= 0 && B.hand[G.selectedCard]
    ? ET.cardInstance(G, B.hand[G.selectedCard]) : null;
  var pips = "";
  for (var p = 0; p < B.maxEnergy; p++) pips += '<span class="pip' + (p < B.energy ? " full" : "") + '">◆</span>';
  return '<main class="battle-screen">' +
    (G.banner ? '<div class="turn-banner">' + ET.esc(G.banner) + "</div>" : "") +
    '<section class="enemy-zone" style="--tint:' + e.tint + '">' +
      '<div class="enemy-hand"><span class="zone-label">Opponent hand</span><div class="backs">' + backs + "</div></div>" +
      '<div class="enemy-main"><div class="enemy-art">' + e.art + ET.floatersHtml(G, "enemy") + "</div>" +
        "<h2>" + ET.esc(e.name) + (e.boss ? " 👑 BOSS" : e.elite ? " 💀 ELITE" : "") + "</h2>" +
        ET.hpBar(e.hp, e.maxHp, "enemy") +
        '<div class="enemy-meta"><span>🛡️ Block <b>' + e.block + "</b></span>" +
        (e.strength ? "<span>💪 Strength <b>+" + e.strength + "</b></span>" : "") +
        '<span class="intent">Intent: <b>' + ET.intentLabel(intent, e) + "</b></span></div>" +
        ET.statusChips(e.statuses) +
      "</div>" +
      ET.logPanel(G) +
    "</section>" +
    '<section class="player-zone">' +
      '<div class="player-main"><div class="player-art">🧙‍♂️' + ET.floatersHtml(G, "player") + "</div>" +
        "<h3>You — the Ember Duelist</h3>" + ET.hpBar(G.hp, G.maxHp, "player") +
        '<div class="player-meta"><span>🛡️ Block <b>' + B.playerBlock + "</b></span>" +
        "<span>⭐ Score <b>" + G.score + "</b></span><span>🪙 <b>" + G.gold + "</b></span></div>" +
        ET.statusChips(B.playerStatuses) + "</div>" +
      '<div class="piles">' +
        '<div class="pile">🂠<b>' + B.drawPile.length + "</b><small>Draw</small></div>" +
        '<div class="pile">♻️<b>' + B.discard.length + "</b><small>Discard</small></div>" +
        '<div class="pile">🚫<b>' + B.exhaust.length + "</b><small>Exhaust</small></div>" +
        '<div class="energy"><div class="pips">' + pips + "</div><b>" + B.energy + " / " + B.maxEnergy + " Energy</b></div>" +
      "</div>" +
      '<div class="battle-actions">' +
        '<button class="big primary" data-action="play-selected"' + (selected ? "" : " disabled") + ">" +
          (selected ? "▶ Play " + ET.esc(selected.name) + " (" + selected.cost + "◆)" : "Select a card") + "</button>" +
        '<button class="big danger" data-action="end-turn">⏭ End Turn (E)</button>' +
      "</div>" +
    "</section>" +
    '<section class="hand-zone"><span class="zone-label">Your hand — click to select, Enter or double-click to play</span>' +
      '<div class="hand">' + (hand || '<p class="empty-hand">Hand empty. End the turn.</p>') + "</div></section>" +
    "</main>";
};
ET.screenDraft = function (G) {
  var cards = (G.draft || []).map(function (id, idx) {
    return '<div class="draft-choice">' + ET.cardFace(G, id, {}) +
      '<button class="big primary" data-action="draft-pick" data-index="' + idx + '">Take this card</button></div>';
  }).join("");
  return '<main class="choice-screen"><h2>🏆 Victory! Choose a reward card</h2>' +
    '<p class="flavor">The foe falls. Its deck scatters — claim one card for your own. ' +
    "❤️ " + G.hp + "/" + G.maxHp + " · 🪙 " + G.gold + " · ⭐ " + G.score + "</p>" +
    '<div class="draft-row">' + cards + "</div>" +
    '<button class="big" data-action="draft-skip">Skip — gain 30 gold instead</button></main>';
};
ET.screenShop = function (G) {
  var shop = G.shop;
  var cards = shop.cards.map(function (id, idx) {
    var card = ET.cardById(id), price = ET.cardPrice(card);
    var bought = shop.bought["c" + idx];
    return '<div class="draft-choice">' + ET.cardFace(G, id, { price: price }) +
      '<button class="big" data-action="shop-card" data-index="' + idx + '"' +
      (bought || G.gold < price ? " disabled" : "") + ">" + (bought ? "Sold" : "Buy 🪙 " + price) + "</button></div>";
  }).join("");
  var relics = shop.relics.map(function (id, idx) {
    var r = ET.relicById(id), bought = shop.bought["r" + idx];
    return '<div class="relic-card"><div class="relic-art">' + r.icon + "</div><b>" + r.name +
      "</b><p>" + r.text + '</p><button class="big" data-action="shop-relic" data-index="' + idx + '"' +
      (bought || G.gold < r.price ? " disabled" : "") + ">" + (bought ? "Sold" : "Buy 🪙 " + r.price) + "</button></div>";
  }).join("");
  return '<main class="choice-screen"><h2>🛒 The Ember Market</h2>' +
    '<p class="flavor">🪙 ' + G.gold + " gold · ❤️ " + G.hp + "/" + G.maxHp + " · Deck " + G.deck.length + " cards</p>" +
    (G.message ? '<div class="message">' + ET.esc(G.message) + "</div>" : "") +
    '<div class="draft-row">' + cards + "</div>" +
    '<div class="relic-row">' + relics + "</div>" +
    '<div class="shop-services">' +
      '<button class="big" data-action="shop-heal"' + (G.gold < shop.healPrice ? " disabled" : "") +
        ">🩹 Heal 20 HP — 🪙 " + shop.healPrice + "</button>" +
      '<button class="big" data-action="shop-remove"' + (G.gold < shop.removePrice || G.deck.length <= 5 ? " disabled" : "") +
        ">🗑️ Remove a random card — 🪙 " + shop.removePrice + "</button>" +
      '<button class="big primary" data-action="leave-node">Leave shop ▶</button>' +
    "</div></main>";
};
ET.screenRest = function (G) {
  var healAmt = Math.round(G.maxHp * 0.35);
  return '<main class="choice-screen"><h2>🏕️ Rest Site</h2>' +
    '<p class="flavor">Embers crackle. ❤️ ' + G.hp + "/" + G.maxHp + " · ⭐ " + G.score + "</p>" +
    '<div class="rest-row">' +
      '<button class="rest-choice" data-action="rest-heal"><span>🛌</span><b>Rest</b><small>Heal ' + healAmt + " HP</small></button>" +
      '<button class="rest-choice" data-action="rest-upgrade"><span>⚒️</span><b>Temper</b><small>Upgrade a random card (+3)</small></button>' +
      '<button class="rest-choice" data-action="rest-train"><span>🏋️</span><b>Train</b><small>+8 Max HP, heal 8</small></button>' +
    "</div></main>";
};
ET.screenEvent = function (G) {
  var ev = G.event;
  var choices = ev.choices.map(function (choice, idx) {
    var disabled = choice.needGold && G.gold < choice.needGold;
    return '<button class="big event-choice" data-action="event-choice" data-index="' + idx + '"' +
      (disabled ? " disabled" : "") + ">" + ET.esc(choice.label) + "</button>";
  }).join("");
  return '<main class="choice-screen"><div class="event-art">' + ev.art + "</div><h2>" +
    ET.esc(ev.title) + '</h2><p class="flavor">' + ET.esc(ev.text) + "</p>" +
    '<p class="flavor">❤️ ' + G.hp + "/" + G.maxHp + " · 🪙 " + G.gold + "</p>" +
    '<div class="event-choices">' + choices + "</div></main>";
};
ET.screenEnd = function (G, won) {
  var relics = G.relics.map(function (id) {
    var r = ET.relicById(id);
    return '<span class="relic-icon big-icon" title="' + ET.esc(r.name) + '">' + r.icon + "</span>";
  }).join("");
  var deckList = G.deck.map(function (id) {
    return '<span class="deck-chip">' + ET.cardById(id).art + " " + ET.esc(ET.cardInstance(G, id).name) + "</span>";
  }).join("");
  return '<main class="end-screen ' + (won ? "won" : "lost") + '">' +
    '<div class="end-art">' + (won ? "👑🔥🏆" : "💀🌑🕯️") + "</div>" +
    "<h1>" + (won ? "VICTORY!" : "DEFEAT") + "</h1>" +
    '<p class="tagline">' + (won
      ? "The Warden falls. The Emberthrone is yours, duelist."
      : "The throne keeps its fire… this time. Rise and duel again.") + "</p>" +
    '<div class="final-score">⭐ ' + G.score + " points · " + ET.DIFFICULTIES[G.difficulty].name + "</div>" +
    ET.statsGrid(G) +
    (relics ? '<div class="end-relics">' + relics + "</div>" : "") +
    '<div class="end-deck"><h3>Final Deck (' + G.deck.length + ")</h3>" + deckList + "</div>" +
    '<div class="titlemenu"><button class="big primary" data-action="new-run">⚔️ New Run</button>' +
    '<button class="big" data-action="to-title">Title Screen</button></div></main>';
};
ET.overlayHtml = function (G) {
  var body = "";
  if (G.overlay === "howto") {
    body = "<h2>📖 How to Play</h2>" +
      "<p><b>Goal:</b> climb 3 acts of branching nodes and defeat the Warden of the Emberthrone.</p>" +
      "<p><b>Battle:</b> each turn you draw 5 cards and gain energy. Click a card (or press 1–9), " +
      "then Play (Enter) or double-click. Watch the enemy <b>intent</b> — defend before big hits.</p>" +
      "<p><b>Statuses:</b> 🔥 Burn and ☠️ Venom tick over time · ❄️ Frost weakens attacks · " +
      "🌵 Thorns reflect · 💪 Strength adds damage · 🌫️ Weak cuts damage · 🎯 Vulnerable amplifies it.</p>" +
      "<p><b>Families:</b> 🔥 Ember burns · ❄️ Frost blocks and chills · 🌿 Thorn poisons and reflects · " +
      "🌑 Void draws and gambles. Draft 1 of 3 cards after every victory.</p>" +
      "<p><b>Nodes:</b> ⚔️ Battle · 💀 Elite (relic loot) · 🏕️ Rest · 🛒 Shop · ❓ Event · 💎 Treasure · 👑 Boss.</p>" +
      "<p><b>Keys:</b> 1–9 select card · Enter play · E end turn · Esc pause.</p>";
  } else if (G.overlay === "settings") {
    body = "<h2>⚙️ Settings</h2>" +
      '<label class="setting"><input type="checkbox" data-setting="sound"' + (G.settings.sound ? " checked" : "") + "> 🔊 Sound effects</label>" +
      '<label class="setting"><input type="checkbox" data-setting="music"' + (G.settings.music ? " checked" : "") + "> 🎵 Music loop</label>" +
      '<label class="setting">Animation speed ' +
        '<select data-setting="speed">' +
        [0.5, 1, 2].map(function (v) {
          return '<option value="' + v + '"' + (G.settings.speed === v ? " selected" : "") + ">" + v + "×</option>";
        }).join("") + "</select></label>" +
      '<p class="flavor">Seed ' + G.seed + " · " + ET.CARDS.length + " cards · " +
        ET.ENEMIES.length + " enemies · " + ET.RELICS.length + " relics</p>";
  } else if (G.overlay === "pause") {
    body = "<h2>⏸ Paused</h2><p>The embers wait for you.</p>" +
      '<div class="titlemenu"><button class="big primary" data-action="resume">▶ Resume</button>' +
      '<button class="big" data-action="settings">⚙️ Settings</button>' +
      '<button class="big" data-action="howto">📖 How to Play</button>' +
      '<button class="big danger" data-action="abandon">Abandon Run</button></div>';
  } else if (G.overlay === "deck") {
    var counts = {};
    G.deck.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    body = "<h2>🂠 Your Deck (" + G.deck.length + ")</h2><div class=\"deck-grid\">" +
      Object.keys(counts).sort(function (a, b) {
        return ET.RARITY_ORDER[ET.cardById(b).rarity] - ET.RARITY_ORDER[ET.cardById(a).rarity];
      }).map(function (id) {
        return '<div class="deck-entry">' + ET.cardFace(G, id, { small: true }) +
          '<span class="deck-count">× ' + counts[id] + "</span></div>";
      }).join("") + "</div>";
  }
  return '<div class="overlay"><div class="overlay-card">' + body +
    '<button class="big" data-action="close-overlay">Close ✕</button></div></div>';
};
