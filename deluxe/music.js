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
    document.querySelector('#track').textContent = enabled && started && active ? '♪ '+titles[active] : '';
    if (bus) bus.gain.setTargetAtTime(enabled ? level / 100 : 0, context.currentTime, .04);
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ enabled, level })); } catch {}
    update();
  }
  const titles = {
    atlas:'十二境航圖', harbor:'港灣晨風', archive:'密卷迴廊', frost:'星雪之夜',
    expedition:'公會遠征', verdict:'最後的證詞', honor:'王城凱旋'
  };
  const themes = ['harbor','frost','expedition','archive','frost','expedition',
                  'frost','harbor','archive','harbor','expedition','frost'];
  let requested = 'atlas', active, channel, revision = 0;
  function screen() {
    const room = app.querySelector('[data-case]');
    if (app.querySelector('[data-reward=true]')) return change('honor');
    if (!room) return change(app.querySelector('.atlas') ? 'atlas' : 'archive');
    const stage = room.dataset.stage;
    if (stage==='3') return change('verdict');
    const theme = themes[Number(room.dataset.case)];
    if (stage==='1') return change(theme==='archive'?'frost':'archive');
    if (stage==='2') return change(theme==='expedition'?'harbor':'expedition');
    change(theme);
  }
  function change(track) {
    if (requested===track) return;
    requested=track;
    if (started && enabled) queueTrack();
  }
  function queueTrack() {
    const id=++revision;
    if(active===requested) {
      loading=null;
      update();
      return;
    }
    loading=loadTrack(requested,id).catch(()=>{
      if(id!==revision) return;
      if(!source) failed();
      else status.textContent='曲目載入中斷，繼續播放上一首。';
    }).finally(()=>{
      if(id===revision){loading=null;update();}
    });
  }
  async function loadTrack(track,id) {
    const response=await fetch('assets/'+track+'.mp3');
    if (!response.ok) throw new Error('Track unavailable');
    const bytes=await response.arrayBuffer();
    if(id!==revision) return;
    const buffer=await context.decodeAudioData(bytes);
    if(id!==revision) return;
    const now=context.currentTime;
    const next=context.createBufferSource();
    const gain=context.createGain();
    next.buffer=buffer;
    next.loop=true;
    next.connect(gain).connect(bus);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(1,now+.55);
    next.start();
    if(source) {
      channel.gain.cancelScheduledValues(now);
      channel.gain.setValueAtTime(channel.gain.value,now);
      channel.gain.linearRampToValueAtTime(0,now+.5);
      source.stop(now+.55);
    }
    source=next;
    channel=gain;
    active=track;
    status.textContent='';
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
      queueTrack();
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
  app.addEventListener('screen',screen);
  return { tone, screen, change };
})();
