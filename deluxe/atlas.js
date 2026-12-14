'use strict';
const ports = [[20,78],[17,46],[28,20],[45,42],[63,71],[86,74],[85,20]];
const trails = ['M20 78 C28 64 12 58 17 46','M17 46 Q24 42 28 20',
  'M28 20 Q36 34 45 42','M45 42 C49 57 61 48 63 71',
  'M63 71 Q76 87 86 74','M86 74 C66 52 96 44 85 20'];
const memories = [
  '付款紀錄與開票證明，哪一份能證明拿到了機票？',
  '沿著訂房當天的說明，找回旅館原先的承諾。',
  '重看訂金收據與報價單，拼出兩次報價的差異。',
  '在公告裡找出業者名稱，再核對異動日期。',
  '從旅客的確認信，一路追到旅店的入住名冊。',
  '誰在招攬旅客？誰收款？誰負責安排行程？',
  '對照原訂行程和通知時間，還原消失的冰河遊船。'
];
function nextPort() { return realms.findIndex((_, i) => !(player.best[i] >= 60)); }
function replayButton() { return '<button class="primary" data-action="replay">▶ 重溫七案旅程</button>'; }
function atlas(solved) {
  const next = nextPort();
  const label = i => player.best[i] >= 60 ? '已破案 ' + player.best[i] + '分' :
    player.best[i] !== undefined ? '再挑戰 ' + player.best[i] + '分' : '接受委託 · 10題';
  return `<section class="atlas">
    <div class="chart-title"><h2>七境遠征圖</h2><strong>公會印章　${solved} / 7</strong></div>
    <div class="case-grid chart">
      <img class="terrain" src="assets/atlas.webp" width="1536" height="1024" alt="西南港口至東北冰域的七境地圖">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${trails.map((d,i)=>`<path d="${d}" class="shadow"/><path d="${d}" class="${player.best[i]>=60 && player.best[i+1]>=60?'lit':'trail'}"/>`).join('')}</svg>
      ${ports.map(([x,y],i)=>`<button class="tile pin ${i===next?'beacon':''} ${player.best[i]>=60?'won':''}" style="left:${x}%;top:${y}%" data-action="brief" data-index="${i}"
        aria-label="第${i+1}案 ${realms[i][0]} ${CASES[i].title} ${label(i)}" title="${CASES[i].title} · ${label(i)}">
        <b>${player.best[i]>=60?`<img src="assets/seal-${i+1}.webp" alt="">`:i+1}</b>
        <span>${realms[i][0]}${player.best[i]>=60?' ✓':''}</span></button>`).join('')}
    </div>
    <div class="dispatch">${next<0 ? replayButton() : `<button class="primary" data-action="brief" data-index="${next}">前往${realms[next][0]} ›</button>`}
      <small>${next<0?'皇家公會總章已解鎖':'點選任一地標出發，每案達 60 分即可蓋章。'}</small></div>
    <details><summary>案件索引 · 依週次選案</summary>${CASES.map((c,i)=>`<button class="ledger" data-action="brief" data-index="${i}"><small>第${c.week}週 · ${i+1}　${realms[i][0]}</small> ${c.title} <small>${label(i)}</small></button>`).join('')}</details>
  </section>`;
}

function finale() {
  if (nextPort() !== -1 || document.querySelector('.cinema')) return;
  const full = graduate();
  const dialog = document.createElement('dialog');
  dialog.className = 'cinema';
  dialog.setAttribute('aria-label',full?'全學期回顧':'七境遠征・破案回顧');
  dialog.innerHTML = `<div class="film"></div><div class="reel" aria-hidden="true">${realms.map((_,i)=>`<img src="assets/seal-${i+1}.webp" alt="">`).join('')}</div>
    <div class="row"><button class="pause">暫停</button><button class="skip">跳至授勳</button><button class="exit">關閉回顧</button></div>`;
  document.body.append(dialog);
  const film = dialog.querySelector('.film'), pause = dialog.querySelector('.pause'), skip = dialog.querySelector('.skip');
  const badges = dialog.querySelectorAll('.reel img');
  let frame = -1, timer, paused = false;
  const name = heroes[player.hero][0];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function schedule() {
    clearTimeout(timer);
    if (!paused && frame < (full?9:7)) timer = setTimeout(()=>show(frame+1), frame<0 ? 2400 : 3300);
  }
  function show(i) {
    frame = i;
    badges.forEach((b,k)=> b.classList.toggle('bright', k<=i));
    const end = i===(full?9:7);
    skip.hidden = end;
    pause.textContent = end ? '重新播放' : paused ? '繼續播放' : '暫停';
    if (end) {
      film.innerHTML = `<section class="award"><div class="rays"></div><img class="grand" src="assets/seal-8.webp" alt="">
        <p class="eyebrow">ROYAL DETECTIVE GUILD</p><h2>${full?'17 週全破・公會首席偵探':'七案全破・皇家公會總章'}</h2>
        <p>${name}　Lv. ${level()} · ${xp()} EXP</p><p>完美破案 ${realms.filter((_,k)=>player.best[k]===100).length} 案 · 七枚印章集齊</p></section>`;
      if (!reduced) {
        for (let k=0;k<40;k++) {
          const spark = document.createElement('i');
          spark.style.cssText = 'left:'+Math.random()*100+'%;animation-delay:'+Math.random()*1.2+'s';
          film.append(spark);
        }
      }
      guildAudio.tone(true);
    } else if (i<0) {
      film.innerHTML = `<section class="opening">${portrait(player.hero)}<h2>${name} 的七境遠征</h2><p>${full?'從第一份卷宗到三分鐘結案發表。':'七封委託，一段值得記住的旅程。'}</p></section>`;
    } else if (i>=7) {
      film.innerHTML = `<section class="opening"><h2>${i===7?'第 14、15 週 · 追查原文':'第 16、17 週 · 結案陳詞'}</h2>
      ${talk(i===7?'從停機原因到十二萬元，你分清了園方說法、市府公告和最終認定。':'證據、改善建議、還沒解開的疑問……三分鐘，換你向公會報告了！')}</section>`;
    } else {
      film.innerHTML = `<section class="memory">${scene(i)}<div><p class="eyebrow">CASE 0${i+1}　${realms[i][0]} · 最佳 ${player.best[i]} 分</p>
        <h2>${CASES[i].title}</h2><p>${memories[i]}</p></div></section>`;
    }
    schedule();
  }
  pause.onclick = () => {
    if(frame===(full?9:7)) { paused=false; dialog.classList.remove('paused'); show(-1); return; }
    paused = !paused;
    dialog.classList.toggle('paused',paused);
    pause.textContent = paused ? '繼續播放' : '暫停';
    schedule();
  };
  skip.onclick = () => { paused=false; dialog.classList.remove('paused'); show(full?9:7); pause.focus(); };
  dialog.querySelector('.exit').onclick = () => dialog.close();
  dialog.onclose = () => { clearTimeout(timer); dialog.remove(); };
  dialog.showModal();
  show(reduced ? (full?9:7) : -1);
}
