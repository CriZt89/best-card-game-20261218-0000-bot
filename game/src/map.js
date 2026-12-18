// Branching 3-act map generation and node resolution.
window.ET = window.ET || {};
ET.NODE_INFO = {
  battle: { icon: "⚔️", name: "Battle" },
  elite:  { icon: "💀", name: "Elite" },
  rest:   { icon: "🏕️", name: "Rest" },
  shop:   { icon: "🛒", name: "Shop" },
  event:  { icon: "❓", name: "Event" },
  boss:   { icon: "👑", name: "Boss" },
  treasure: { icon: "💎", name: "Treasure" }
};
ET.generateMap = function (G) {
  var rows = [];
  var totalRows = 7;
  for (var r = 0; r < totalRows; r++) {
    var count = r === totalRows - 1 ? 1 : 2 + Math.floor(G.rng() * 2);
    var row = [];
    for (var c = 0; c < count; c++) {
      var type;
      if (r === totalRows - 1) type = G.act === 3 ? "boss" : "elite";
      else if (r === 0) type = "battle";
      else if (r === totalRows - 2) type = G.rng() < 0.6 ? "rest" : "shop";
      else {
        var roll = G.rng();
        type = roll < 0.45 ? "battle" : roll < 0.58 ? "elite" : roll < 0.7 ? "event"
             : roll < 0.82 ? "shop" : roll < 0.92 ? "rest" : "treasure";
      }
      row.push({ id: "a" + G.act + "r" + r + "c" + c, row: r, col: c, type: type, done: false });
    }
    rows.push(row);
  }
  return rows;
};
ET.availableNodes = function (G) {
  if (!G.map) return [];
  var nextRow = G.row + 1;
  if (nextRow >= G.map.length) return [];
  return G.map[nextRow];
};
ET.enterNode = function (G, node) {
  G.currentNode = node;
  G.row = node.row;
  node.done = true;
  ET.addLog(G, ET.NODE_INFO[node.type].icon + " " + ET.NODE_INFO[node.type].name + " — " + ET.ACT_NAMES[G.act]);
  switch (node.type) {
    case "battle": case "elite": case "boss":
      ET.startBattle(G, ET.chooseEnemyForNode(G, node), node.type);
      break;
    case "rest":
      G.screen = "rest";
      break;
    case "shop":
      G.shop = ET.rollShop(G);
      G.screen = "shop";
      break;
    case "event":
      G.event = ET.pick(ET.EVENTS, G.rng);
      G.screen = "event";
      break;
    case "treasure": {
      var gold = ET.gainGold(G, 60 + G.act * 25);
      var relic = ET.rollRelic(G);
      if (relic) ET.grantRelic(G, relic);
      G.message = "💎 Treasure! +" + gold + " gold" + (relic ? " and relic " + ET.relicById(relic).name + "!" : ".");
      ET.addScore(G, 60);
      ET.afterNode(G);
      break;
    }
  }
  ET.saveRun(G);
};
ET.afterNode = function (G) {
  if (G.screen === "victory" || G.screen === "defeat") return;
  if (G.row >= (G.map ? G.map.length - 1 : 6)) {
    if (G.act >= 3) { G.screen = "victory"; return; }
    G.act++;
    G.row = -1;
    G.map = ET.generateMap(G);
    var healed = ET.healPlayer(G, Math.round(G.maxHp * 0.3));
    G.message = "🌅 " + ET.ACT_NAMES[G.act] + " — healed " + healed + " HP. " + ET.ACT_FLAVOR[G.act];
    ET.addScore(G, 150);
    ET.addLog(G, "🌅 Entered " + ET.ACT_NAMES[G.act] + ".");
  }
  G.screen = "map";
  ET.saveRun(G);
};
ET.rollRelic = function (G) {
  var pool = ET.RELICS.filter(function (r) { return G.relics.indexOf(r.id) < 0; });
  if (!pool.length) return null;
  return ET.pick(pool, G.rng).id;
};
ET.grantRelic = function (G, id) {
  if (G.relics.indexOf(id) >= 0) return;
  G.relics.push(id);
  if (id === "frost_heart") { G.maxHp += 12; ET.healPlayer(G, 12); }
  ET.addLog(G, "✨ Relic gained: " + ET.relicById(id).name + ".");
  ET.playSound(G, "relic");
};
ET.rollShop = function (G) {
  var cards = [], guard = 0;
  while (cards.length < 4 && guard++ < 60) {
    var c = ET.pick(ET.CARDS, G.rng);
    if (cards.indexOf(c.id) < 0) cards.push(c.id);
  }
  var relics = [], guard2 = 0;
  while (relics.length < 2 && guard2++ < 40) {
    var r = ET.rollRelic(G);
    if (r && relics.indexOf(r) < 0) relics.push(r);
    else break;
  }
  return { cards: cards, relics: relics, healPrice: 50, removePrice: 75, bought: {} };
};
ET.cardPrice = function (card) {
  return { common: 45, uncommon: 75, rare: 120, legendary: 200 }[card.rarity] || 60;
};
ET.applyEventChoice = function (G, choice) {
  var fx = choice.fx || {};
  if (choice.needGold && G.gold < choice.needGold) { G.message = "Not enough gold."; return false; }
  if (fx.gold) ET.gainGold(G, fx.gold);
  if (fx.heal) ET.healPlayer(G, fx.heal);
  if (fx.hurt) G.hp = Math.max(1, G.hp - fx.hurt);
  if (fx.maxHp) { G.maxHp += fx.maxHp; ET.healPlayer(G, fx.maxHp); }
  if (fx.upgrade) ET.upgradeRandomCard(G);
  if (fx.gamble) {
    G.gold -= fx.gamble;
    if (G.rng() < 0.5) { ET.gainGold(G, 130); G.message = "🎲 The void smiles! +130 gold."; }
    else G.message = "🎲 The void shrugs. Bet lost.";
  } else {
    G.message = "✨ " + choice.label;
  }
  ET.addScore(G, 25);
  ET.afterNode(G);
  return true;
};
ET.upgradeRandomCard = function (G) {
  var candidates = G.deck.filter(function (id) {
    var c = ET.cardById(id);
    return (c.fx.dmg || c.fx.block) && (G.upgrades[id] || 0) < 2;
  });
  if (!candidates.length) return null;
  var id = ET.pick(candidates, G.rng);
  G.upgrades[id] = (G.upgrades[id] || 0) + 1;
  ET.addLog(G, "⚒️ " + ET.cardById(id).name + " tempered to +" + G.upgrades[id] + ".");
  return id;
};
