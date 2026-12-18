// Enemy roster: 12 original foes across 3 acts, intent patterns included.
window.ET = window.ET || {};
// intent kinds: attack, multi, defend, buff, debuff, drain, summon(heal self)
ET.ENEMIES = [
  { id:"cinder_imp", name:"Cinder Imp", act:1, hp:34, art:"👺", tint:"#ff7a3c", gold:22,
    pattern:[{k:"attack",v:6},{k:"attack",v:7},{k:"buff",v:2},{k:"attack",v:9}] },
  { id:"moss_goblin", name:"Moss Goblin", act:1, hp:40, art:"🧌", tint:"#7ee081", gold:24,
    pattern:[{k:"attack",v:5},{k:"defend",v:8},{k:"multi",v:3,n:2},{k:"attack",v:8}] },
  { id:"frost_wisp", name:"Frost Wisp", act:1, hp:30, art:"👻", tint:"#6fd3ff", gold:26,
    pattern:[{k:"debuff",v:1},{k:"attack",v:8},{k:"attack",v:6},{k:"defend",v:6}] },
  { id:"grave_acolyte", name:"Grave Acolyte", act:1, hp:44, art:"🧙", tint:"#c39bff", gold:30, elite:true,
    pattern:[{k:"attack",v:8},{k:"drain",v:6},{k:"buff",v:2},{k:"multi",v:4,n:2}] },
  { id:"thornback_boar", name:"Thornback Boar", act:2, hp:62, art:"🐗", tint:"#a3d97e", gold:38,
    pattern:[{k:"attack",v:10},{k:"attack",v:8},{k:"defend",v:12},{k:"multi",v:5,n:2}] },
  { id:"ash_knight", name:"Ash Knight", act:2, hp:70, art:"♞", tint:"#ffb26b", gold:42,
    pattern:[{k:"attack",v:11},{k:"defend",v:10},{k:"attack",v:13},{k:"buff",v:3}] },
  { id:"mirror_witch", name:"Mirror Witch", act:2, hp:58, art:"🧙‍♀️", tint:"#e0aaff", gold:46,
    pattern:[{k:"debuff",v:2},{k:"attack",v:10},{k:"drain",v:8},{k:"attack",v:12}] },
  { id:"glacier_golem", name:"Glacier Golem", act:2, hp:92, art:"🗿", tint:"#9be7ff", gold:60, elite:true,
    pattern:[{k:"defend",v:16},{k:"attack",v:14},{k:"attack",v:11},{k:"multi",v:6,n:2}] },
  { id:"void_reaper", name:"Void Reaper", act:3, hp:88, art:"💀", tint:"#c39bff", gold:66,
    pattern:[{k:"attack",v:14},{k:"drain",v:10},{k:"multi",v:6,n:3},{k:"buff",v:3}] },
  { id:"pyre_dragon", name:"Pyre Dragon Whelp", act:3, hp:96, art:"🐉", tint:"#ff8c42", gold:72,
    pattern:[{k:"attack",v:15},{k:"attack",v:12},{k:"defend",v:12},{k:"multi",v:7,n:2}] },
  { id:"storm_herald", name:"Storm Herald", act:3, hp:82, art:"⚡", tint:"#ffe066", gold:70, elite:true,
    pattern:[{k:"multi",v:5,n:3},{k:"debuff",v:2},{k:"attack",v:16},{k:"buff",v:3}] },
  { id:"emberthrone_warden", name:"Warden of the Emberthrone", act:3, hp:142, art:"👑", tint:"#ffd166", gold:200, boss:true,
    pattern:[{k:"attack",v:15},{k:"defend",v:16},{k:"multi",v:7,n:3},{k:"buff",v:3},{k:"drain",v:11},{k:"attack",v:18}] }
];
ET.enemyById = function (id) {
  for (var i = 0; i < ET.ENEMIES.length; i++) if (ET.ENEMIES[i].id === id) return ET.ENEMIES[i];
  return ET.ENEMIES[0];
};
ET.ACT_NAMES = ["", "Act I — The Ashen Vale", "Act II — The Thornwood Deep", "Act III — The Emberthrone"];
ET.ACT_FLAVOR = ["",
  "Cinders drift over a valley that never cooled.",
  "Roots remember every duel ever lost here.",
  "The throne burns. Its Warden is waiting."];
ET.intentLabel = function (intent, enemy) {
  var bonus = enemy && enemy.strength ? enemy.strength : 0;
  switch (intent.k) {
    case "attack": return "⚔️ Attack " + (intent.v + bonus);
    case "multi": return "⚔️ Attack " + (intent.v + bonus) + " × " + intent.n;
    case "defend": return "🛡️ Defend " + intent.v;
    case "buff": return "💪 Gain " + intent.v + " Strength";
    case "debuff": return "🌫️ Weaken you " + intent.v;
    case "drain": return "🩸 Drain " + (intent.v + bonus);
    default: return "❓ Unknown";
  }
};
ET.EVENTS = [
  { id:"shrine", title:"Shrine of Embers", art:"⛩️",
    text:"A warm shrine hums with old duels. Offer gold, or pray for free?",
    choices:[
      { label:"Offer 40 gold — heal 18 HP", needGold:40, fx:{gold:-40, heal:18} },
      { label:"Pray — gain a random relic blessing (+8 Max HP)", fx:{maxHp:8} },
      { label:"Walk away", fx:{} } ] },
  { id:"gambler", title:"The Masked Gambler", art:"🎭",
    text:"\"Double or nothing, duelist? The void provides.\"",
    choices:[
      { label:"Bet 50 gold (50% to win 130)", needGold:50, fx:{gamble:50} },
      { label:"Take 20 gold and leave", fx:{gold:20} },
      { label:"Refuse", fx:{} } ] },
  { id:"forge", title:"Wandering Forge", art:"⚒️",
    text:"A smith with soot-black hands offers to temper one of your cards.",
    choices:[
      { label:"Temper a card (+3 damage forever)", fx:{upgrade:1} },
      { label:"Sell scrap — gain 45 gold", fx:{gold:45} },
      { label:"Leave", fx:{} } ] },
  { id:"spring", title:"Moonlit Spring", art:"🌙",
    text:"Silver water. Drinking deeply might restore — or change — you.",
    choices:[
      { label:"Drink — heal 14 HP", fx:{heal:14} },
      { label:"Bathe — +6 Max HP, lose 6 HP", fx:{maxHp:6, hurt:6} },
      { label:"Fill a flask — gain 30 gold value", fx:{gold:30} } ] }
];
