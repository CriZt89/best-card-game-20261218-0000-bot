// Input handling, actions, boot, screenshot/demo hooks driving real state.
window.ET = window.ET || {};
ET.G = null;
ET.startRun = function (G) {
  G.map = ET.generateMap(G);
  G.row = -1;
  G.act = 1;
  G.screen = "map";
  G.message = "🌅 " + ET.ACT_NAMES[1] + " — " + ET.ACT_FLAVOR[1];
  ET.addLog(G, "🔥 A new duel begins (" + ET.DIFFICULTIES[G.difficulty].name + ", seed " + G.seed + ").");
  ET.saveRun(G);
};
ET.freshGame = function (seed, difficulty, settings) {
  var G = ET.newRun(seed, difficulty);
  if (settings) G.settings = settings;
  ET.G = G;
  return G;
};
ET.handleAction = function (G, action, index) {
  ET.playSound(G, "click");
  switch (action) {
    case "difficulty":
      G.difficulty = index;
      var diff = ET.DIFFICULTIES[index];
      G.hp = diff.hp; G.maxHp = diff.hp;
      break;
    case "new-run": {
      var seed = Math.floor(Math.random() * 900000000) + 1000;
      var fresh = ET.freshGame(seed, G.difficulty, G.settings);
      ET.startRun(fresh);
      G = fresh;
      break;
    }
    case "continue": {
      var save = ET.loadRun();
      if (save) {
        var loaded = ET.freshGame(save.seed, save.difficulty, G.settings);
        loaded.hp = save.hp; loaded.maxHp = save.maxHp; loaded.gold = save.gold;
        loaded.score = save.score; loaded.deck = save.deck; loaded.upgrades = save.upgrades || {};
        loaded.relics = save.relics; loaded.act = save.act; loaded.stats = save.stats;
        loaded.phoenixUsed = save.phoenixUsed;
        loaded.map = ET.generateMap(loaded);
        loaded.row = Math.min(save.row, loaded.map.length - 2);
        loaded.screen = "map";
        loaded.message = "▶ Run restored. Choose your next node.";
        G = loaded;
      }
      break;
    }
    case "to-title": G.screen = "title"; G.overlay = null; break;
    case "howto": G.overlay = "howto"; break;
    case "settings": G.overlay = "settings"; break;
    case "pause": G.overlay = "pause"; break;
    case "deck": G.overlay = "deck"; break;
    case "resume": case "close-overlay": G.overlay = null; break;
    case "abandon":
      ET.clearSave();
      G = ET.freshGame(G.seed, G.difficulty, G.settings);
      break;
    case "node": {
      var found = null;
      G.map.forEach(function (row) { row.forEach(function (n) { if (n.id === index) found = n; }); });
      if (found && ET.availableNodes(G).indexOf(found) >= 0) {
        G.message = "";
        ET.enterNode(G, found);
      }
      break;
    }
    case "select-card": {
      var idx = parseInt(index, 10);
      if (G.selectedCard === idx) {
        var res = ET.playCard(G, idx);
        if (!res.ok) G.message = res.why;
      } else G.selectedCard = idx;
      break;
    }
    case "play-selected":
      if (G.selectedCard >= 0) {
        var played = ET.playCard(G, G.selectedCard);
        if (!played.ok) { G.message = played.why; ET.shake(".hand-zone"); }
      }
      break;
    case "end-turn":
      G.banner = "Enemy Turn";
      ET.endTurn(G);
      if (G.screen === "battle") ET.shake(".player-zone");
      break;
    case "draft-pick": {
      var pickId = G.draft[parseInt(index, 10)];
      if (pickId) {
        G.deck.push(pickId);
        ET.addLog(G, "🃏 Drafted " + ET.cardById(pickId).name + ".");
        G.message = "🃏 " + ET.cardById(pickId).name + " joined your deck (" + G.deck.length + " cards).";
        ET.playSound(G, "relic");
      }
      G.draft = null;
      ET.afterNode(G);
      break;
    }
    case "draft-skip":
      ET.gainGold(G, 30);
      G.message = "🪙 Skipped the draft for 30 gold.";
      G.draft = null;
      ET.afterNode(G);
      break;
    case "shop-card": {
      var ci = parseInt(index, 10), cardId = G.shop.cards[ci];
      var price = ET.cardPrice(ET.cardById(cardId));
      if (G.gold >= price && !G.shop.bought["c" + ci]) {
        G.gold -= price;
        G.shop.bought["c" + ci] = true;
        G.deck.push(cardId);
        G.message = "🛒 Bought " + ET.cardById(cardId).name + ".";
        ET.playSound(G, "coin");
      }
      break;
    }
    case "shop-relic": {
      var ri = parseInt(index, 10), relicId = G.shop.relics[ri];
      var relic = ET.relicById(relicId);
      if (G.gold >= relic.price && !G.shop.bought["r" + ri]) {
        G.gold -= relic.price;
        G.shop.bought["r" + ri] = true;
        ET.grantRelic(G, relicId);
        G.message = "✨ Bought relic " + relic.name + ".";
      }
      break;
    }
    case "shop-heal":
      if (G.gold >= G.shop.healPrice) {
        G.gold -= G.shop.healPrice;
        var healed = ET.healPlayer(G, 20);
        G.message = "🩹 Healed " + healed + " HP.";
      }
      break;
    case "shop-remove":
      if (G.gold >= G.shop.removePrice && G.deck.length > 5) {
        G.gold -= G.shop.removePrice;
        var removedIdx = Math.floor(G.rng() * G.deck.length);
        var removed = G.deck.splice(removedIdx, 1)[0];
        G.message = "🗑️ Removed " + ET.cardById(removed).name + " from your deck.";
      }
      break;
    case "leave-node": G.shop = null; G.message = ""; ET.afterNode(G); break;
    case "rest-heal": {
      var restHeal = ET.healPlayer(G, Math.round(G.maxHp * 0.35));
      G.message = "🛌 Rested. Healed " + restHeal + " HP.";
      ET.afterNode(G);
      break;
    }
    case "rest-upgrade": {
      var upId = ET.upgradeRandomCard(G);
      G.message = upId ? "⚒️ Tempered " + ET.cardById(upId).name + "." : "No card could be tempered.";
      ET.afterNode(G);
      break;
    }
    case "rest-train":
      G.maxHp += 8;
      ET.healPlayer(G, 8);
      G.message = "🏋️ Trained. +8 Max HP.";
      ET.afterNode(G);
      break;
    case "event-choice": {
      var choice = G.event.choices[parseInt(index, 10)];
      if (choice) ET.applyEventChoice(G, choice);
      break;
    }
  }
  ET.render(G);
  return G;
};
ET.bindInput = function () {
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action]");
    if (!el || el.disabled) return;
    ET.G = ET.handleAction(ET.G, el.getAttribute("data-action"), el.getAttribute("data-index"));
  });
  document.addEventListener("dblclick", function (ev) {
    var el = ev.target.closest('[data-action="select-card"]');
    if (!el) return;
    var res = ET.playCard(ET.G, parseInt(el.getAttribute("data-index"), 10));
    if (!res.ok) ET.G.message = res.why;
    ET.render(ET.G);
  });
  document.addEventListener("change", function (ev) {
    var el = ev.target.closest("[data-setting]");
    if (!el) return;
    var key = el.getAttribute("data-setting");
    if (key === "speed") ET.G.settings.speed = parseFloat(el.value);
    else ET.G.settings[key] = el.checked;
    if (key === "music") ET.setMusic(ET.G, el.checked);
    ET.render(ET.G);
  });
  document.addEventListener("keydown", function (ev) {
    var G = ET.G;
    if (!G) return;
    if (ev.key === "Escape") {
      G.overlay = G.overlay ? null : "pause";
      ET.render(G);
      return;
    }
    if (G.screen !== "battle" || G.overlay) return;
    if (/^[1-9]$/.test(ev.key)) {
      var idx = parseInt(ev.key, 10) - 1;
      if (idx < G.battle.hand.length) { G.selectedCard = idx; ET.render(G); }
    } else if (ev.key === "Enter" && G.selectedCard >= 0) {
      var res = ET.playCard(G, G.selectedCard);
      if (!res.ok) G.message = res.why;
      ET.render(G);
    } else if (ev.key.toLowerCase() === "e") {
      ET.handleAction(G, "end-turn");
    }
  });
};
// Demo/screenshot hooks: build a real run state, then render it.
ET.demoState = function (kind, seed) {
  var G = ET.freshGame(seed || 20261218, "knight");
  G.settings.sound = false;
  if (kind === "title") return G;
  ET.startRun(G);
  if (kind === "map") return G;
  // Play forward deterministically into a rich mid-game state.
  G.act = 2; G.row = 2; G.map = ET.generateMap(G);
  G.map[0].forEach(function (n) { n.done = true; });
  G.map[1].forEach(function (n) { n.done = true; });
  G.map[2].forEach(function (n) { n.done = true; });
  G.deck = ET.STARTER_DECK.concat(["flame_arc", "glacier_stance", "venom_fang", "fate_twist", "magma_fist"]);
  G.relics = ["ember_crown", "thorn_charm", "gilded_coin"];
  G.gold = 187; G.score = 1240; G.hp = 52; G.maxHp = 70;
  G.stats = { battles: 6, wins: 6, elites: 1, cardsPlayed: 48, damageDealt: 412,
    damageTaken: 96, goldEarned: 310, turns: 31, bestHit: 24 };
  if (kind === "battle") {
    ET.startBattle(G, "glacier_golem", "elite");
    var B = G.battle;
    B.turn = 4; B.energy = 2;
    B.hand = ["magma_fist", "ice_wall", "venom_fang", "fate_twist", "cinder_slash"];
    B.drawPile = G.deck.slice(0, 6);
    B.discard = ["spark_dart", "rime_shard", "bark_skin"];
    B.exhaust = ["kindle"];
    B.playerBlock = 9;
    B.playerStatuses.thorns = 3;
    B.playerStatuses.strength = 1;
    B.enemy.hp = 57;
    B.enemy.block = 6;
    B.enemy.statuses.burn = 4;
    B.enemy.statuses.venom = 3;
    B.enemy.statuses.frost = 2;
    B.enemy.statuses.vuln = 1;
    B.enemy.handBacks = 4;
    G.selectedCard = 0;
    G.banner = "Your Turn 4";
    ET.addLog(G, "🔥 Magma Fist is ready. The Golem telegraphs a heavy blow.");
    return G;
  }
  if (kind === "victory") {
    G.act = 3; G.hp = 38; G.score = 3840; G.gold = 264;
    G.deck = G.deck.concat(["worldfire", "eclipse_blade", "avalanche"]);
    G.relics = G.relics.concat(["void_lens", "phoenix_feather"]);
    G.stats.wins = 14; G.stats.battles = 14; G.stats.elites = 3;
    G.stats.damageDealt = 1480; G.stats.cardsPlayed = 132; G.stats.bestHit = 31;
    G.screen = "victory";
    return G;
  }
  if (kind === "defeat") {
    G.hp = 0; G.score = 1610; G.act = 2;
    G.stats.wins = 7; G.stats.battles = 8; G.stats.damageTaken = 238;
    G.screen = "defeat";
    return G;
  }
  return G;
};
ET.boot = function () {
  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get("seed") || "20261218", 10);
  var shot = params.get("shot");
  var G = shot ? ET.demoState(shot, seed) : ET.freshGame(seed, "knight");
  ET.bindInput();
  ET.render(G);
  Object.defineProperty(window, "__ET_GAME__", { get: function () { return ET.G; } });
};
if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ET.boot);
  else ET.boot();
}
