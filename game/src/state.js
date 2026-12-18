// Seeded RNG + run state.
window.ET = window.ET || {};
ET.makeRng = function (seed) {
  var s = (seed >>> 0) || 123456789;
  return function () {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
};
ET.shuffle = function (arr, rng) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
ET.pick = function (arr, rng) { return arr[Math.floor(rng() * arr.length)]; };
ET.DIFFICULTIES = {
  wanderer: { name: "Wanderer", hp: 80, enemyScale: 0.85, scoreMul: 1, desc: "A gentle climb. 80 HP, softer foes." },
  knight:   { name: "Knight",   hp: 70, enemyScale: 1.0,  scoreMul: 1.5, desc: "The intended duel. 70 HP." },
  doom:     { name: "Doom",     hp: 60, enemyScale: 1.2,  scoreMul: 2.2, desc: "The throne shows no mercy. 60 HP, brutal foes." }
};
ET.newRun = function (seed, difficulty) {
  var diff = ET.DIFFICULTIES[difficulty] || ET.DIFFICULTIES.knight;
  return {
    seed: seed, difficulty: difficulty || "knight",
    rng: ET.makeRng(seed),
    screen: "title", overlay: null,
    hp: diff.hp, maxHp: diff.hp, gold: 60, score: 0,
    deck: ET.STARTER_DECK.slice(), upgrades: {},
    relics: [], act: 1, row: -1, map: null, currentNode: null,
    battle: null, draft: null, shop: null, event: null,
    stats: { battles: 0, wins: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, goldEarned: 0, turns: 0, bestHit: 0 },
    phoenixUsed: false, log: [], banner: "", floaters: [],
    settings: { sound: true, music: false, speed: 1 },
    selectedCard: -1, message: ""
  };
};
ET.hasRelic = function (G, id) { return G.relics.indexOf(id) >= 0; };
ET.addLog = function (G, text) {
  G.log.push(text);
  if (G.log.length > 60) G.log.shift();
};
ET.addScore = function (G, pts) {
  var mul = (ET.DIFFICULTIES[G.difficulty] || {}).scoreMul || 1;
  G.score += Math.round(pts * mul);
};
ET.healPlayer = function (G, amount) {
  var before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  return G.hp - before;
};
ET.gainGold = function (G, amount) {
  if (amount > 0 && ET.hasRelic(G, "gilded_coin")) amount = Math.round(amount * 1.4);
  G.gold = Math.max(0, G.gold + amount);
  if (amount > 0) G.stats.goldEarned += amount;
  return amount;
};
ET.cardInstance = function (G, id) {
  var base = ET.cardById(id);
  var up = G && G.upgrades ? (G.upgrades[id] || 0) : 0;
  var copy = {};
  for (var k in base) copy[k] = base[k];
  copy.fx = {};
  for (var f in base.fx) copy.fx[f] = base.fx[f];
  if (up > 0) {
    copy.name = base.name + " +" + up;
    if (copy.fx.dmg) copy.fx.dmg += 3 * up;
    if (copy.fx.block) copy.fx.block += 3 * up;
    copy.text = base.text + " (Tempered +" + up + ")";
  }
  return copy;
};
ET.saveRun = function (G) {
  try {
    var data = { seed: G.seed, difficulty: G.difficulty, hp: G.hp, maxHp: G.maxHp,
      gold: G.gold, score: G.score, deck: G.deck, upgrades: G.upgrades,
      relics: G.relics, act: G.act, row: G.row, stats: G.stats, phoenixUsed: G.phoenixUsed };
    localStorage.setItem("emberthrone-save", JSON.stringify(data));
  } catch (e) { /* offline file mode may block storage; game still plays */ }
};
ET.loadRun = function () {
  try {
    var raw = localStorage.getItem("emberthrone-save");
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
};
ET.clearSave = function () {
  try { localStorage.removeItem("emberthrone-save"); } catch (e) {}
};
