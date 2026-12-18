// WebAudio synth SFX + tiny music loop. No audio files, fully offline.
window.ET = window.ET || {};
ET._audioCtx = null;
ET._musicTimer = null;
ET.audioCtx = function () {
  if (!ET._audioCtx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ET._audioCtx = new AC();
  }
  if (ET._audioCtx.state === "suspended") ET._audioCtx.resume();
  return ET._audioCtx;
};
ET.tone = function (freq, dur, type, vol, slideTo) {
  var ctx = ET.audioCtx();
  if (!ctx) return;
  var osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
};
ET.playSound = function (G, kind) {
  if (!G || !G.settings || !G.settings.sound) return;
  try {
    switch (kind) {
      case "card": ET.tone(520, 0.09, "triangle", 0.08, 760); break;
      case "fire": ET.tone(180, 0.22, "sawtooth", 0.07, 60); ET.tone(90, 0.3, "triangle", 0.1, 45); break;
      case "ice": ET.tone(1250, 0.16, "sine", 0.08, 1900); ET.tone(1875, 0.1, "sine", 0.05, 2400); break;
      case "hit": ET.tone(140, 0.14, "square", 0.09, 70); break;
      case "block": ET.tone(300, 0.12, "triangle", 0.09, 220); break;
      case "win": [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { ET.tone(f, 0.22, "triangle", 0.1); }, i * 110); }); break;
      case "lose": [392, 330, 262, 196].forEach(function (f, i) {
        setTimeout(function () { ET.tone(f, 0.3, "sine", 0.1); }, i * 160); }); break;
      case "relic": ET.tone(880, 0.2, "sine", 0.09, 1320); ET.tone(1320, 0.25, "sine", 0.06, 1760); break;
      case "click": ET.tone(700, 0.05, "sine", 0.05); break;
      case "coin": ET.tone(990, 0.08, "square", 0.05, 1480); break;
    }
  } catch (e) { /* audio is optional */ }
};
ET.setMusic = function (G, on) {
  if (ET._musicTimer) { clearInterval(ET._musicTimer); ET._musicTimer = null; }
  if (!on) return;
  var scale = [220, 262, 294, 330, 392, 440, 523, 440, 392, 330];
  var step = 0;
  ET._musicTimer = setInterval(function () {
    if (!G.settings.music) return;
    try {
      ET.tone(scale[step % scale.length], 0.42, "triangle", 0.035);
      if (step % 4 === 0) ET.tone(110, 0.8, "sine", 0.05);
    } catch (e) {}
    step++;
  }, 460);
};
