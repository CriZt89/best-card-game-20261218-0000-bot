// EMBERTHRONE DUEL - card catalogue. 40 original cards, 4 families.
window.ET = window.ET || {};
ET.FAMILIES = {
  ember: { name: "Ember", icon: "🔥", color: "#ff7a3c", dark: "#5a1e08", blurb: "Burn that keeps biting" },
  frost: { name: "Frost", icon: "❄️", color: "#6fd3ff", dark: "#0d3350", blurb: "Block, chill and control" },
  thorn: { name: "Thorn", icon: "🌿", color: "#7ee081", dark: "#173d1a", blurb: "Thorns, venom and growth" },
  void:  { name: "Void",  icon: "🌑", color: "#c39bff", dark: "#2c1450", blurb: "Draw, exhaust and gambles" }
};
// effect keys: dmg, block, burn, frost, venom, thorns, draw, energy, heal,
// strength, weak, vuln, exhaustSelf, gold, allStatus, doubleBurn, lifeSteal
ET.CARDS = [
  // ---- EMBER (10) ----
  { id:"spark_dart", name:"Spark Dart", fam:"ember", cost:0, rarity:"common", type:"Attack", art:"✦", text:"Deal 4 damage.", fx:{dmg:4} },
  { id:"cinder_slash", name:"Cinder Slash", fam:"ember", cost:1, rarity:"common", type:"Attack", art:"🗡️", text:"Deal 7 damage. Apply 1 Burn.", fx:{dmg:7,burn:1} },
  { id:"ember_guard", name:"Ember Guard", fam:"ember", cost:1, rarity:"common", type:"Skill", art:"🛡️", text:"Gain 6 Block. Apply 1 Burn.", fx:{block:6,burn:1} },
  { id:"kindle", name:"Kindle", fam:"ember", cost:0, rarity:"common", type:"Skill", art:"🕯️", text:"Apply 3 Burn. Exhaust.", fx:{burn:3,exhaustSelf:1} },
  { id:"flame_arc", name:"Flame Arc", fam:"ember", cost:2, rarity:"uncommon", type:"Attack", art:"🌋", text:"Deal 11 damage. Apply 2 Burn.", fx:{dmg:11,burn:2} },
  { id:"ashen_rage", name:"Ashen Rage", fam:"ember", cost:1, rarity:"uncommon", type:"Power", art:"😤", text:"Gain 2 Strength. Exhaust.", fx:{strength:2,exhaustSelf:1} },
  { id:"pyre_offering", name:"Pyre Offering", fam:"ember", cost:1, rarity:"uncommon", type:"Skill", art:"🔥", text:"Gain 2 Energy. Exhaust.", fx:{energy:2,exhaustSelf:1} },
  { id:"magma_fist", name:"Magma Fist", fam:"ember", cost:2, rarity:"rare", type:"Attack", art:"👊", text:"Deal 16 damage. Apply 2 Burn.", fx:{dmg:16,burn:2} },
  { id:"stoke_the_pyre", name:"Stoke the Pyre", fam:"ember", cost:1, rarity:"rare", type:"Skill", art:"♨️", text:"Double the enemy's Burn.", fx:{doubleBurn:1} },
  { id:"worldfire", name:"Worldfire", fam:"ember", cost:3, rarity:"legendary", type:"Attack", art:"☄️", text:"Deal 22 damage. Apply 5 Burn.", fx:{dmg:22,burn:5} },
  // ---- FROST (10) ----
  { id:"rime_shard", name:"Rime Shard", fam:"frost", cost:0, rarity:"common", type:"Attack", art:"🧊", text:"Deal 3 damage. Apply 1 Frost.", fx:{dmg:3,frost:1} },
  { id:"ice_wall", name:"Ice Wall", fam:"frost", cost:1, rarity:"common", type:"Skill", art:"🧱", text:"Gain 8 Block.", fx:{block:8} },
  { id:"frost_bite", name:"Frost Bite", fam:"frost", cost:1, rarity:"common", type:"Attack", art:"🥶", text:"Deal 6 damage. Apply 2 Frost.", fx:{dmg:6,frost:2} },
  { id:"chill_touch", name:"Chill Touch", fam:"frost", cost:1, rarity:"common", type:"Skill", art:"👋", text:"Apply 2 Frost and 1 Weak.", fx:{frost:2,weak:1} },
  { id:"glacier_stance", name:"Glacier Stance", fam:"frost", cost:2, rarity:"uncommon", type:"Skill", art:"🏔️", text:"Gain 14 Block. Draw 1 card.", fx:{block:14,draw:1} },
  { id:"shatter", name:"Shatter", fam:"frost", cost:1, rarity:"uncommon", type:"Attack", art:"💥", text:"Deal 5 damage, +3 per Frost on enemy.", fx:{dmg:5,shatter:3} },
  { id:"winter_veil", name:"Winter Veil", fam:"frost", cost:1, rarity:"uncommon", type:"Skill", art:"🌨️", text:"Gain 5 Block. Enemy gains 1 Weak.", fx:{block:5,weak:1} },
  { id:"permafrost", name:"Permafrost", fam:"frost", cost:2, rarity:"rare", type:"Power", art:"❄️", text:"Gain 3 Thorns and 8 Block. Exhaust.", fx:{thorns:3,block:8,exhaustSelf:1} },
  { id:"avalanche", name:"Avalanche", fam:"frost", cost:2, rarity:"rare", type:"Attack", art:"⛄", text:"Deal 14 damage. Apply 3 Frost.", fx:{dmg:14,frost:3} },
  { id:"heart_of_winter", name:"Heart of Winter", fam:"frost", cost:3, rarity:"legendary", type:"Skill", art:"💎", text:"Gain 20 Block. Apply 5 Frost, 2 Weak.", fx:{block:20,frost:5,weak:2} },
  // ---- THORN (10) ----
  { id:"thorn_prick", name:"Thorn Prick", fam:"thorn", cost:0, rarity:"common", type:"Attack", art:"📌", text:"Deal 3 damage. Apply 1 Venom.", fx:{dmg:3,venom:1} },
  { id:"bark_skin", name:"Bark Skin", fam:"thorn", cost:1, rarity:"common", type:"Skill", art:"🌳", text:"Gain 5 Block and 2 Thorns.", fx:{block:5,thorns:2} },
  { id:"vine_lash", name:"Vine Lash", fam:"thorn", cost:1, rarity:"common", type:"Attack", art:"🌱", text:"Deal 6 damage. Apply 2 Venom.", fx:{dmg:6,venom:2} },
  { id:"spore_cloud", name:"Spore Cloud", fam:"thorn", cost:1, rarity:"common", type:"Skill", art:"🍄", text:"Apply 3 Venom and 1 Vulnerable.", fx:{venom:3,vuln:1} },
  { id:"bramble_maze", name:"Bramble Maze", fam:"thorn", cost:2, rarity:"uncommon", type:"Skill", art:"🌀", text:"Gain 10 Block and 3 Thorns.", fx:{block:10,thorns:3} },
  { id:"photosynth", name:"Photosynthesis", fam:"thorn", cost:1, rarity:"uncommon", type:"Skill", art:"☀️", text:"Heal 5 HP. Draw 1 card.", fx:{heal:5,draw:1} },
  { id:"venom_fang", name:"Venom Fang", fam:"thorn", cost:1, rarity:"uncommon", type:"Attack", art:"🐍", text:"Deal 4 damage. Apply 4 Venom.", fx:{dmg:4,venom:4} },
  { id:"elder_growth", name:"Elder Growth", fam:"thorn", cost:2, rarity:"rare", type:"Power", art:"🌲", text:"Gain 2 Strength, heal 6. Exhaust.", fx:{strength:2,heal:6,exhaustSelf:1} },
  { id:"strangling_roots", name:"Strangling Roots", fam:"thorn", cost:2, rarity:"rare", type:"Attack", art:"🪵", text:"Deal 10 damage. Apply 3 Venom, 1 Weak.", fx:{dmg:10,venom:3,weak:1} },
  { id:"worldtree_wrath", name:"Worldtree Wrath", fam:"thorn", cost:3, rarity:"legendary", type:"Attack", art:"🌍", text:"Deal 18 damage. Gain 5 Thorns, heal 8.", fx:{dmg:18,thorns:5,heal:8} },
  // ---- VOID (10) ----
  { id:"void_peek", name:"Void Peek", fam:"void", cost:0, rarity:"common", type:"Skill", art:"👁️", text:"Draw 2 cards. Exhaust.", fx:{draw:2,exhaustSelf:1} },
  { id:"umbral_cut", name:"Umbral Cut", fam:"void", cost:1, rarity:"common", type:"Attack", art:"🌙", text:"Deal 8 damage.", fx:{dmg:8} },
  { id:"gloom_ward", name:"Gloom Ward", fam:"void", cost:1, rarity:"common", type:"Skill", art:"🔮", text:"Gain 7 Block. Draw 1 card.", fx:{block:7,draw:1} },
  { id:"siphon", name:"Siphon", fam:"void", cost:1, rarity:"common", type:"Attack", art:"🩸", text:"Deal 5 damage. Heal equal to damage.", fx:{dmg:5,lifeSteal:1} },
  { id:"fate_twist", name:"Fate Twist", fam:"void", cost:1, rarity:"uncommon", type:"Skill", art:"🎲", text:"Draw 3 cards. Exhaust.", fx:{draw:3,exhaustSelf:1} },
  { id:"curse_mark", name:"Curse Mark", fam:"void", cost:1, rarity:"uncommon", type:"Skill", art:"☠️", text:"Apply 2 Vulnerable and 1 Weak.", fx:{vuln:2,weak:1} },
  { id:"night_surge", name:"Night Surge", fam:"void", cost:0, rarity:"uncommon", type:"Skill", art:"⚡", text:"Gain 1 Energy. Draw 1 card. Exhaust.", fx:{energy:1,draw:1,exhaustSelf:1} },
  { id:"eclipse_blade", name:"Eclipse Blade", fam:"void", cost:2, rarity:"rare", type:"Attack", art:"🌒", text:"Deal 13 damage. Apply 2 Vulnerable.", fx:{dmg:13,vuln:2} },
  { id:"soul_harvest", name:"Soul Harvest", fam:"void", cost:2, rarity:"rare", type:"Attack", art:"👻", text:"Deal 10 damage. Gain 25 gold. Heal 4.", fx:{dmg:10,gold:25,heal:4} },
  { id:"event_horizon", name:"Event Horizon", fam:"void", cost:3, rarity:"legendary", type:"Attack", art:"🕳️", text:"Deal 20 damage. Draw 2. Gain 1 Energy.", fx:{dmg:20,draw:2,energy:1} }
];
ET.cardById = function (id) {
  for (var i = 0; i < ET.CARDS.length; i++) if (ET.CARDS[i].id === id) return ET.CARDS[i];
  return ET.CARDS[0];
};
ET.STARTER_DECK = ["cinder_slash","cinder_slash","spark_dart","ember_guard","ice_wall","rime_shard","vine_lash","bark_skin","umbral_cut","void_peek"];
ET.RELICS = [
  { id:"ember_crown", name:"Ember Crown", icon:"👑", text:"Start each battle with 2 Burn on the enemy.", price:150 },
  { id:"frost_heart", name:"Frost Heart", icon:"💙", text:"+12 Max HP. Heal 12 now.", price:140 },
  { id:"thorn_charm", name:"Thorn Charm", icon:"🧿", text:"Start each battle with 3 Thorns.", price:130 },
  { id:"void_lens", name:"Void Lens", icon:"🔭", text:"Draw 1 extra card each turn.", price:180 },
  { id:"gilded_coin", name:"Gilded Coin", icon:"🪙", text:"Earn 40% more gold from battles.", price:120 },
  { id:"war_drum", name:"War Drum", icon:"🥁", text:"Start each battle with 1 Strength.", price:160 },
  { id:"aegis_stone", name:"Aegis Stone", icon:"🗿", text:"Start each battle with 8 Block.", price:130 },
  { id:"phoenix_feather", name:"Phoenix Feather", icon:"🪶", text:"Once per run, survive death at 15 HP.", price:200 },
  { id:"energy_crystal", name:"Energy Crystal", icon:"💠", text:"+1 Energy every turn.", price:220 },
  { id:"venom_vial", name:"Venom Vial", icon:"🧪", text:"Start each battle with 3 Venom on the enemy.", price:140 }
];
ET.relicById = function (id) {
  for (var i = 0; i < ET.RELICS.length; i++) if (ET.RELICS[i].id === id) return ET.RELICS[i];
  return ET.RELICS[0];
};
ET.RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
ET.RARITY_COLOR = { common: "#b8c4d4", uncommon: "#6fd3ff", rare: "#ffd166", legendary: "#ff8fab" };
