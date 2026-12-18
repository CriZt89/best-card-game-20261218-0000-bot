// Enemy AI: executes the telegraphed intent.
window.ET = window.ET || {};
ET.enemyTurn = function (G) {
  var B = G.battle, e = B.enemy;
  e.block = 0;
  if (e.statuses.burn > 0) {
    var burn = e.statuses.burn;
    e.hp -= burn;
    ET.floatText(G, "enemy", "🔥-" + burn, "");
    ET.addLog(G, "🔥 Burn deals " + burn + " to " + e.name + ".");
    e.statuses.burn = Math.max(0, burn - 1);
    if (e.hp <= 0) { ET.winBattle(G); return; }
  }
  var intent = ET.currentIntent(G);
  var frostCut = Math.min(5, e.statuses.frost);
  function hitAmount(base) {
    var dmg = base + e.strength + (G.act - 1) - frostCut;
    if (e.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
    return Math.max(0, dmg);
  }
  function strike(base, label) {
    var dealt = ET.damagePlayer(G, hitAmount(base), false);
    ET.addLog(G, label + " hits you for " + dealt + ".");
    if (B.playerStatuses.thorns > 0 && dealt >= 0) {
      e.hp -= B.playerStatuses.thorns;
      ET.floatText(G, "enemy", "🌵-" + B.playerStatuses.thorns, "");
      ET.addLog(G, "🌵 Thorns reflect " + B.playerStatuses.thorns + ".");
    }
    ET.playSound(G, "hit");
  }
  switch (intent.k) {
    case "attack":
      strike(intent.v, "⚔️ " + e.name);
      break;
    case "multi":
      for (var i = 0; i < intent.n; i++) {
        strike(intent.v, "⚔️ " + e.name + " strike " + (i + 1));
        if (G.hp <= 0 || e.hp <= 0) break;
      }
      break;
    case "defend":
      e.block += intent.v;
      ET.addLog(G, "🛡️ " + e.name + " gains " + intent.v + " Block.");
      ET.playSound(G, "block");
      break;
    case "buff":
      e.strength += intent.v;
      ET.addLog(G, "💪 " + e.name + " gains " + intent.v + " Strength (now +" + e.strength + ").");
      break;
    case "debuff":
      B.playerStatuses.weak += intent.v;
      ET.addLog(G, "🌫️ " + e.name + " weakens you (" + intent.v + ").");
      break;
    case "drain": {
      var before = G.hp;
      strike(intent.v, "🩸 " + e.name + " drains");
      var drained = Math.max(0, before - G.hp);
      if (drained > 0) {
        e.hp = Math.min(e.maxHp, e.hp + drained);
        ET.addLog(G, "🩸 " + e.name + " heals " + drained + " HP.");
      }
      break;
    }
  }
  if (e.statuses.frost > 0) e.statuses.frost = Math.max(0, e.statuses.frost - 1);
  e.handBacks = 3 + Math.floor(G.rng() * 3);
  if (e.hp <= 0) { ET.winBattle(G); return; }
  ET.checkDefeat(G);
};
ET.chooseEnemyForNode = function (G, node) {
  if (node.type === "boss") return "emberthrone_warden";
  var pool = ET.ENEMIES.filter(function (e) {
    if (e.boss) return false;
    if (node.type === "elite") return e.elite && e.act <= G.act;
    return !e.elite && e.act === G.act;
  });
  if (!pool.length) pool = ET.ENEMIES.filter(function (e) { return !e.boss && !e.elite; });
  return ET.pick(pool, G.rng).id;
};
