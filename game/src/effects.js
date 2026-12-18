// Floating damage numbers, particle bursts, confetti.
window.ET = window.ET || {};
ET.floatText = function (G, target, text, cls) {
  G.floaters.push({ target: target, text: text, cls: cls || "", id: Date.now() + Math.random() });
  if (G.floaters.length > 14) G.floaters.shift();
  setTimeout(function () {
    G.floaters = G.floaters.filter(function (f) { return Date.now() - f.id < 1400; });
    if (ET.render) ET.render(G);
  }, 1450);
};
ET.burst = function (G, family) {
  var colors = { ember: "#ff7a3c", frost: "#6fd3ff", thorn: "#7ee081", void: "#c39bff" };
  ET.spawnParticles(colors[family] || "#ffd166", 16);
};
ET.confetti = function (G) {
  ["#ffd166", "#ff8fab", "#6fd3ff", "#7ee081", "#c39bff"].forEach(function (c) {
    ET.spawnParticles(c, 22, true);
  });
};
ET.spawnParticles = function (color, count, fromTop) {
  if (typeof document === "undefined") return;
  var layer = document.getElementById("fx-layer");
  if (!layer) return;
  for (var i = 0; i < count; i++) {
    var p = document.createElement("div");
    p.className = "particle";
    var size = 5 + Math.random() * 8;
    p.style.width = size + "px";
    p.style.height = size + "px";
    p.style.background = color;
    p.style.left = (fromTop ? Math.random() * 100 : 38 + Math.random() * 24) + "%";
    p.style.top = (fromTop ? -2 : 30 + Math.random() * 20) + "%";
    p.style.setProperty("--dx", (Math.random() * 240 - 120) + "px");
    p.style.setProperty("--dy", (fromTop ? 420 + Math.random() * 260 : -(60 + Math.random() * 160)) + "px");
    p.style.animationDuration = (0.9 + Math.random() * 0.9) + "s";
    layer.appendChild(p);
    (function (el) { setTimeout(function () { el.remove(); }, 2000); })(p);
  }
};
ET.shake = function (selector) {
  if (typeof document === "undefined") return;
  var el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
};
