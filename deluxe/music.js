'use strict';

// A single audio graph survives route changes. Start only during a gesture.
const guildAudio = (() => {
  const music = document.querySelector('#music');
  const fx = document.querySelector('#effects');
  const volume = document.querySelector('#volume');
  const status = document.querySelector('#music-status');
  const key = 'guild:expedition';
  let enabled = true, level = 35, context, bus, source, loading, started = false;
  try {
    const prefs = JSON.parse(localStorage.getItem(key));
    enabled = prefs?.enabled !== false;
    if (Number.isInteger(prefs?.level)) level = Math.max(1, Math.min(100, prefs.level));
  } catch {}
  function update() {
    music.setAttribute('aria-pressed', String(enabled && started));
    music.textContent = !enabled ? '♫ 音樂 關' : !started ? '♫ 播放音樂' :
      loading && !source ? '♫ 載入中…' : '♫ 音樂 開';
    fx.setAttribute('aria-pressed', String(player.sound));
    fx.textContent = '音效 ' + (player.sound ? '開' : '關');
    volume.value = level;
    if (bus) bus.gain.setTargetAtTime(enabled ? level / 100 : 0, context.currentTime, .04);
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ enabled, level })); } catch {}
    update();
  }
  async function loadTrack() {
    const response = await fetch('assets/expedition.mp3');
    if (!response.ok) throw new Error('Track unavailable');
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(bus);
    source.start();
  }
  function start() {
    if (!enabled && !player.sound) return;
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        bus = context.createGain();
        bus.gain.value = 0;
        bus.connect(context.destination);
        context.onstatechange = update;
      }
      if (context.state !== 'running') context.resume().catch(failed);
      if (!enabled || started) return;
      started = true;
      status.textContent = '';
      if (!source && !loading) {
        loading = loadTrack().catch(failed).finally(() => { loading = null; update(); });
      }
      update();
    } catch { failed(); }
  }
  function failed() {
    started = false;
    status.textContent = '聲音暫時無法播放，請點按重試';
    update();
  }
  function tone(correct) {
    if (!player.sound || !context) return;
    const t = context.currentTime;
    (correct ? [523.25,659.25,784] : [349.23,293.66]).forEach((hz,i) => {
      const voice = context.createOscillator(), gain = context.createGain();
      const at = t + .085*i;
      voice.frequency.value = hz;
      voice.type = correct ? 'sine' : 'triangle';
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.105,at+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,at+.42);
      voice.connect(gain).connect(context.destination);
      voice.start(at);
      voice.stop(at+.45);
    });
  }
  music.onclick = () => {
    enabled = !started;
    if (enabled) start();
    else { started = false; status.textContent = ''; }
    save();
  };
  volume.oninput = () => {
    level = Number(volume.value);
    enabled = true;
    start();
    save();
  };
  fx.onclick = () => {
    player.sound = !player.sound;
    savePlayer();
    update();
    if (player.sound) { start(); tone(true); }
  };
  document.querySelector('#app').addEventListener('click', start, true);
  window.addEventListener('storage', update);
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) context.suspend().catch(() => {});
    else if (started || player.sound) context.resume().catch(failed);
  });
  update();
  return { tone };
})();
