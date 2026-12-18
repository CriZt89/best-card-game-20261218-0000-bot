// Combat engine: turns, statuses, damage, victory/defeat.
window.ET = window.ET || {};
ET.STATUS_INFO = {
  burn:     { icon: "🔥", name: "Burn",     desc: "Takes damage at turn start, then -1" },
  frost:    { icon: "❄️", name: "Frost",    desc: "Attacks deal 1 less per Frost (max -5)" },
  venom:    { icon: "☠️", name: "Venom",    desc: "Takes damage at turn end, then -1" },
  thorns:   { icon: "🌵", name: "Thorns",   desc: "Attacker takes damage back" },
  strength: { icon: "💪", name: "Strength", desc: "+1 attack damage per stack" },
  weak:     { icon: "🌫️", name: "Weak",     desc: "Attacks deal 25% less" },
  vuln:     { icon: "🎯", name: "Vulnerable", desc: "Takes 50% more attack damage" }
};
ET.emptyStatuses = function () {
  return { burn: 0, frost: 0, venom: 0, thorns: 0, strength: 0, weak: 0, vuln: 0 };
};
ET.startBattle = function (G, enemyId, nodeType) {
  var base = ET.enemyById(enemyId);
  var diff = ET.DIFFICULTIES[G.difficulty] || ET.DIFFICULTIES.knight;
  var actScale = 1 + (G.act - 1) * 0.10;
  var hp = Math.round(base.hp * diff.enemyScale * actScale);
  var enemy = {
    id: base.id, name: base.name, art: base.art, tint: base.tint,
    hp: hp, maxHp: hp, block: 0, gold: base.gold, elite: !!base.elite, boss: !!base.boss,
    pattern: base.pattern, intentIdx: Math.floor(G.rng() * base.pattern.length),
    statuses: ET.emptyStatuses(), strength: 0,
    handBacks: 3 + Math.floor(G.rng() * 3)
  };
  var battle = {
    enemy: enemy, nodeType: nodeType || "battle", turn: 0,
    energy: 3, maxEnergy: 3 + (ET.hasRelic(G, "energy_crystal") ? 1 : 0),
    drawPile: ET.shuffle(G.deck, G.rng), hand: [], discard: [], exhaust: [],
    playerBlock: 0, playerStatuses: ET.emptyStatuses(), over: false
  };
  G.battle = battle;
  G.screen = "battle";
  G.selectedCard = -1;
  if (ET.hasRelic(G, "ember_crown")) enemy.statuses.burn += 2;
  if (ET.hasRelic(G, "venom_vial")) enemy.statuses.venom += 3;
  if (ET.hasRelic(G, "thorn_charm")) battle.playerStatuses.thorns += 3;
  if (ET.hasRelic(G, "war_drum")) battle.playerStatuses.strength += 1;
  if (ET.hasRelic(G, "aegis_stone")) battle.playerBlock += 8;
  ET.addLog(G, "⚔️ " + enemy.name + " appears! (" + hp + " HP)");
  ET.beginPlayerTurn(G, true);
  return battle;
};
ET.currentIntent = function (G) {
  var e = G.battle.enemy;
  return e.pattern[e.intentIdx % e.pattern.length];
};
ET.drawCards = function (G, n) {
  var B = G.battle, drawn = 0;
  for (var i = 0; i < n; i++) {
    if (B.hand.length >= 10) break;
    if (B.drawPile.length === 0) {
      if (B.discard.length === 0) break;
      B.drawPile = ET.shuffle(B.discard, G.rng);
      B.discard = [];
      ET.addLog(G, "🔀 Discard shuffled into draw pile.");
    }
    B.hand.push(B.drawPile.pop());
    drawn++;
  }
  return drawn;
};
ET.beginPlayerTurn = function (G, first) {
  var B = G.battle;
  B.turn++;
  G.stats.turns++;
  B.energy = B.maxEnergy;
  if (!first) B.playerBlock = 0;
  var burn = B.playerStatuses.burn;
  if (burn > 0) {
    ET.damagePlayer(G, burn, true);
    B.playerStatuses.burn = Math.max(0, burn - 1);
    ET.addLog(G, "🔥 Burn sears you for " + burn + ".");
    if (ET.checkDefeat(G)) return;
  }
  var drawN = 5 + (ET.hasRelic(G, "void_lens") ? 1 : 0);
  ET.drawCards(G, drawN);
  G.banner = "Your Turn " + B.turn;
  ET.addLog(G, "— Turn " + B.turn + ": " + ET.intentLabel(ET.currentIntent(G), B.enemy) + " incoming —");
};
ET.damageEnemy = function (G, amount, isAttack) {
  var B = G.battle, e = B.enemy;
  var dmg = amount;
  if (isAttack) {
    dmg += B.playerStatuses.strength;
    if (B.playerStatuses.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (e.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  var blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  var dealt = dmg - blocked;
  e.hp -= dealt;
  G.stats.damageDealt += dealt;
  if (dealt > G.stats.bestHit) G.stats.bestHit = dealt;
  ET.floatText(G, "enemy", (blocked ? "🛡️" + blocked + " " : "") + "-" + dealt, dealt >= 15 ? "big" : "");
  return dealt;
};
ET.damagePlayer = function (G, amount, ignoreBlock) {
  var B = G.battle;
  var dmg = Math.max(0, amount);
  var blocked = 0;
  if (!ignoreBlock && B) {
    blocked = Math.min(B.playerBlock, dmg);
    B.playerBlock -= blocked;
  }
  var dealt = dmg - blocked;
  G.hp -= dealt;
  G.stats.damageTaken += dealt;
  ET.floatText(G, "player", (blocked ? "🛡️" + blocked + " " : "") + "-" + dealt, dealt >= 12 ? "big hurt" : "hurt");
  return dealt;
};
ET.playCard = function (G, handIndex) {
  var B = G.battle;
  if (!B || B.over) return { ok: false, why: "No battle" };
  var id = B.hand[handIndex];
  if (!id) return { ok: false, why: "No card there" };
  var card = ET.cardInstance(G, id);
  if (card.cost > B.energy) return { ok: false, why: "Not enough energy" };
  B.energy -= card.cost;
  B.hand.splice(handIndex, 1);
  G.selectedCard = -1;
  G.stats.cardsPlayed++;
  var fx = card.fx, e = B.enemy, notes = [];
  var dealt = 0;
  if (fx.shatter) {
    var bonus = e.statuses.frost * fx.shatter;
    dealt = ET.damageEnemy(G, (fx.dmg || 0) + bonus, true);
    notes.push(dealt + " damage (shatter +" + bonus + ")");
  } else if (fx.dmg) {
    dealt = ET.damageEnemy(G, fx.dmg, true);
    notes.push(dealt + " damage");
  }
  if (fx.lifeSteal && dealt > 0) { ET.healPlayer(G, dealt); notes.push("heal " + dealt); }
  if (fx.block) { B.playerBlock += fx.block; notes.push("+" + fx.block + " Block"); }
  if (fx.burn) { e.statuses.burn += fx.burn; notes.push(fx.burn + " Burn"); }
  if (fx.frost) { e.statuses.frost += fx.frost; notes.push(fx.frost + " Frost"); }
  if (fx.venom) { e.statuses.venom += fx.venom; notes.push(fx.venom + " Venom"); }
  if (fx.thorns) { B.playerStatuses.thorns += fx.thorns; notes.push(fx.thorns + " Thorns"); }
  if (fx.strength) { B.playerStatuses.strength += fx.strength; notes.push("+" + fx.strength + " Strength"); }
  if (fx.weak) { e.statuses.weak += fx.weak; notes.push(fx.weak + " Weak"); }
  if (fx.vuln) { e.statuses.vuln += fx.vuln; notes.push(fx.vuln + " Vulnerable"); }
  if (fx.doubleBurn) { var before = e.statuses.burn; e.statuses.burn = before * 2; notes.push("Burn " + before + "→" + e.statuses.burn); }
  if (fx.heal) { var healed = ET.healPlayer(G, fx.heal); notes.push("heal " + healed); }
  if (fx.energy) { B.energy += fx.energy; notes.push("+" + fx.energy + " Energy"); }
  if (fx.gold) { ET.gainGold(G, fx.gold); notes.push("+" + fx.gold + " gold"); }
  if (fx.draw) { var d = ET.drawCards(G, fx.draw); notes.push("draw " + d); }
  if (fx.exhaustSelf) B.exhaust.push(id); else B.discard.push(id);
  ET.addLog(G, card.art + " " + card.name + (notes.length ? ": " + notes.join(", ") + "." : "."));
  ET.playSound(G, card.fam === "ember" ? "fire" : card.fam === "frost" ? "ice" : "card");
  ET.burst(G, card.fam);
  if (e.hp <= 0) ET.winBattle(G);
  return { ok: true, card: card, dealt: dealt };
};
ET.endTurn = function (G) {
  var B = G.battle;
  if (!B || B.over) return;
  B.discard = B.discard.concat(B.hand);
  B.hand = [];
  G.selectedCard = -1;
  var e = B.enemy;
  if (e.statuses.venom > 0) {
    var v = e.statuses.venom;
    e.hp -= v;
    ET.floatText(G, "enemy", "☠️-" + v, "");
    ET.addLog(G, "☠️ Venom deals " + v + " to " + e.name + ".");
    e.statuses.venom = Math.max(0, v - 1);
    if (e.hp <= 0) { ET.winBattle(G); return; }
  }
  if (B.playerStatuses.weak > 0) B.playerStatuses.weak--;
  ET.enemyTurn(G);
  if (B.over) return;
  if (e.statuses.weak > 0) e.statuses.weak--;
  if (e.statuses.vuln > 0) e.statuses.vuln--;
  e.intentIdx++;
  ET.beginPlayerTurn(G, false);
};
ET.winBattle = function (G) {
  var B = G.battle, e = B.enemy;
  if (B.over) return;
  B.over = true;
  G.stats.battles++;
  G.stats.wins++;
  if (e.elite) G.stats.elites++;
  var gold = ET.gainGold(G, e.gold);
  var pts = e.boss ? 500 : e.elite ? 180 : 80;
  ET.addScore(G, pts + Math.max(0, G.hp));
  ET.addLog(G, "🏆 " + e.name + " defeated! +" + gold + " gold, +" + pts + " score.");
  ET.playSound(G, "win");
  ET.confetti(G);
  if (e.boss) {
    ET.addScore(G, G.gold + G.deck.length * 10);
    G.screen = "victory";
    ET.clearSave();
    return;
  }
  if (e.elite) {
    var relicId = ET.rollRelic(G);
    if (relicId) {
      ET.grantRelic(G, relicId);
      ET.addLog(G, "💀 Elite spoils: relic " + ET.relicById(relicId).name + " claimed!");
    }
  }
  G.draft = ET.rollDraft(G);
  G.screen = "draft";
  ET.saveRun(G);
};
ET.rollDraft = function (G) {
  var pool = ET.CARDS.filter(function (c) { return c.rarity !== "legendary" || G.rng() < 0.35; });
  var choices = [], guard = 0;
  while (choices.length < 3 && guard++ < 60) {
    var roll = G.rng();
    var want = roll < 0.55 ? "common" : roll < 0.85 ? "uncommon" : roll < 0.97 ? "rare" : "legendary";
    var tier = pool.filter(function (c) { return c.rarity === want; });
    var c = ET.pick(tier.length ? tier : pool, G.rng);
    if (choices.indexOf(c.id) < 0) choices.push(c.id);
  }
  return choices;
};
ET.checkDefeat = function (G) {
  if (G.hp > 0) return false;
  if (ET.hasRelic(G, "phoenix_feather") && !G.phoenixUsed) {
    G.phoenixUsed = true;
    G.hp = 15;
    ET.addLog(G, "🪶 Phoenix Feather flares! You rise at 15 HP.");
    ET.floatText(G, "player", "🪶 REVIVED", "big");
    return false;
  }
  G.hp = 0;
  if (G.battle) G.battle.over = true;
  G.screen = "defeat";
  ET.playSound(G, "lose");
  ET.clearSave();
  return true;
};
