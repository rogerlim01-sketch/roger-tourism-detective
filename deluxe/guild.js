'use strict';

const heroes = [
  ['亞瑟 Arthur', '皇家推理偵探', 'arthur', '先排出時間線，再找出哪一段缺乏證據。'],
  ['凱伊 Kai', '暗夜情報偵探', 'kai', '同一件事有多種說法，先追到各自的原始來源。'],
  ['里昂 Leon', '科技調查專家', 'leon', '把交易編號、付款和時間戳逐一對上。'],
  ['艾莉絲 Alice', '皇家法規調查官', 'alice', '先找事件當時生效的規則，再核對適用對象。'],
  ['露娜 Luna', '月影情報分析師', 'luna', '把確定的事實與暫時的推測分開記錄。'],
  ['薇拉 Vera', '冒險事件調查員', 'vera', '找出每個角色親眼看見、或有紀錄可查的部分。'],
];
const realms = [
  ['天空港口', '蒼穹之翼章', '飛行票券', '候機塔收到一疊未啟用的航券。飛艇即將離岸，你要先弄清誰收了錢、誰真的開了票。', ['候機塔', '收款櫃檯', '航券庫', '出境閘門']],
  ['翡翠旅館', '翡翠守護章', '翡翠水晶', '山間旅館把一張新告示掛在門口。旅客記得訂房時的服務不同，請找回當時的承諾。', ['旅館大廳', '房型展示間', '用品庫', '山泉客房']],
  ['黃金莊園', '黃金莊園章', '住宿契約', '赴宴的旅客已付訂金，莊園門房卻拿出一張新報價。你需要分開查入住的約定和莊園的經營資格。', ['莊園門廊', '訂房書房', '地方登記處', '金葉庭院']],
  ['商業王城', '皇家商會章', '營業許可', '王城市集一夜之間掛出多張營運異動公告。已報名的商隊想知道自己的行程是否還能出發。', ['商會公告牆', '旅行契約室', '保障檔案間', '王城議事廳']],
  ['幻影旅店', '幻影之眼章', '預約卷軸', '旅人拿著確認卷軸穿過迷霧，櫃檯帳冊卻找不到他的名字。沿著訂單傳遞的路徑追回去。', ['旅店櫃檯', '平台傳訊站', '供應商倉庫', '夜間客房']],
  ['絲路秘境', '絲路勇者章', '冒險羅盤', '沙漠嚮導在市集招募同行者。出發前，公會請你釐清誰收費、誰承辦，以及誰有資格帶隊。', ['駱駝市集', '領隊驛站', '承辦帳房', '邊境門樓']],
  ['極光冰域', '極光冰龍章', '航行契約', '冰河遊船從行程表上消失了。沿著碼頭、通知站和卷宗室，還原行程變更與旅客收到通知的時間。', ['極光碼頭', '航班通知站', '旅遊卷宗室', '冰域仲裁廳']],
];
const stages = ['初級・辨認線索', '中級・比對證據', '高級・綜合推理', 'BOSS・提交案情'];
const app = document.querySelector('#app');
const saveKey = 'tourismRPGPreview';
const questionVersion = 4;
const all = CASES.flatMap((record, caseIndex) =>
  record.questions.map((question, index) => ({
    ...question,
    caseIndex,
    id: caseIndex + '-v' + questionVersion + '-' + index,
  }))
);
let session;

function readSave() {
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(saveKey) || '{}') || {};
  } catch (error) {
    // A blocked or unreadable store can still play in memory.
  }
  return {
    ...data,
    hero: heroes[data.hero] ? Number(data.hero) : 0,
    best: Object.fromEntries(Object.entries(data.best || {}).filter(([key, score]) =>
      /^[0-6]$/.test(key) && Number.isInteger(score) && score >= 0 && score <= 100)),
    wrong: data.questionVersion === questionVersion && Array.isArray(data.wrong)
      ? [...new Set(data.wrong)].filter(id => all.some(question => question.id === id)) : [],
    sound: data.sound === true,
    questionVersion,
  };
}

let player = readSave();

function savePlayer() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(player));
  } catch (error) {
    document.querySelector('#build').textContent = '此瀏覽器目前無法儲存進度';
  }
}

window.addEventListener('storage', event => {
  if (event.key === saveKey) player = readSave();
});

async function showVersion() {
  try {
    const response = await fetch('../version.json', { cache: 'no-store' });
    if (!response.ok) return;
    const version = await response.json();
    if (/^[a-f0-9]{40}$/.test(version.commit)) {
      const build = document.querySelector('#build');
      build.textContent += ' · ' + version.commit.slice(0, 12);
      build.title = version.commit;
    }
  } catch (error) {
    // Offline and file previews retain the edition label.
  }
}

function render(markup, moveFocus = true) {
  app.innerHTML = markup;
  if (moveFocus) {
    app.focus({ preventScroll: true });
    app.scrollIntoView({ block: 'start' });
  }
}

const homeButton = '<button type="button" data-action="home">返回總部</button>';
const xp = () => Object.values(player.best).reduce((total, score) => total + score, 0);
const level = () => 1 + Math.floor(xp() / 100);
const stageFor = question => question.level - 1;

function portrait(index) {
  const [name, , file] = heroes[index];
  return '<img class="portrait" src="assets/' + file + '.webp" alt="' + name + '" width="508" height="508">';
}

function scene(index) {
  return '<img class="scene" src="assets/realm-' + (index + 1) + '.webp" alt="" width="764" height="252">';
}

function seal(index, score) {
  const tier = score === 100 ? '傳說' : score >= 90 ? '鑽石' : score >= 80 ? '黃金' :
    score >= 70 ? '白銀' : '青銅';
  return '<img class="medal" alt="" src="assets/seal-' + (index + 1) + '.webp" width="400" height="400">' +
    '<strong class="seal-label">' + tier + '・' + realms[index][1] + '</strong>';
}

function home(moveFocus = true) {
  const [name, role] = heroes[player.hero];
  const solved = Object.values(player.best).filter(score => score >= 60).length;
  render(`
    <section class="panel guild">
      ${portrait(player.hero)}
      <div>
        <h2>${name} <span class="level">Lv. ${level()}</span></h2>
        <p>${role} · EXP ${xp()} · 已破案 ${solved}/${CASES.length}</p>
        <progress max="100" value="${xp() % 100}" aria-label="距離下一級的經驗進度"></progress>
        <div class="row"><button class="primary" data-action="heroes">選擇冒險搭檔</button></div>
      </div>
      <div class="row guild-tools">
        <button data-action="collection">榮耀收藏館</button>
        <button data-action="library">法規圖鑑</button>
        <button data-action="random">隨機挑戰</button>
        <button data-action="wrong">錯題救援 (${player.wrong.length})</button>
        <button data-action="sound" aria-pressed="${player.sound}">音效 ${player.sound ? '開' : '關'}</button>
      </div>
    </section>
    <h2 class="section-title">七大領域・冒險地圖</h2>
    <div class="grid case-grid">${CASES.map((record, index) => `
      <button class="tile" data-action="brief" data-index="${index}">
        ${scene(index)}
        <span class="case-no">CASE ${String(index + 1).padStart(2, '0')}</span>
        <small>第${record.week}週 · ${realms[index][0]}</small>
        <h3>${record.title}</h3>
        <span class="ranktag">${player.best[index] >= 60 ? '已破案 ' + player.best[index] + '分' :
          player.best[index] !== undefined ? '再挑戰 ' + player.best[index] + '分' : '接受委託 · 10題'}</span>
      </button>`).join('')}</div>`, moveFocus);
}

function choose() {
  render(`${homeButton}<h2>選擇冒險搭檔</h2><div class="grid hero-grid">${heroes.map(
    ([name, role, , tip], index) => `
      <button class="tile ${index === player.hero ? 'selected' : ''}" data-action="choose"
        data-index="${index}" aria-pressed="${player.hero === index}">
        ${portrait(index)}<h3>${name}</h3><small>${role}</small><span>${tip}</span>
      </button>`).join('')}</div>`);
}

function links(index) {
  return DOSSIERS[index].sources.map(id => {
    const [title, version, url] = LEGAL_SOURCES[id];
    return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a><small>${version}</small></li>`;
  }).join('');
}

function details(index) {
  const record = CASES[index];
  return `<p>${record.story}</p>
    <h3>事件時間線</h3><ol>${record.timeline.map(item => '<li>' + item + '</li>').join('')}</ol>
    <h3>相關人物</h3><p>${record.people}</p>
    <h3>官方參考資料</h3><ul class="source-list">${links(index)}</ul>
    <p class="muted">${DOSSIERS[index].pending}</p>`;
}

function route(index, active = -1) {
  return '<ol class="route" aria-label="案件調查路線">' + realms[index][4].map((place, step) =>
    `<li ${active === step ? 'aria-current="step"' : ''}><span>${step + 1}</span>${place}</li>`
  ).join('') + '</ol>';
}

function brief(index) {
  const [realm, , item, story] = realms[index];
  render(`${homeButton}<section class="panel">
    ${scene(index)}<p class="eyebrow">${realm} · 公會委託</p><h2>${CASES[index].title}</h2>
    <p>${story}</p>${route(index)}
    <p>任務道具 · ${item}</p>
    <details><summary>查閱課堂案件檔案</summary>${details(index)}</details>
    <p><button class="primary" data-action="start" data-index="${index}">接受委託</button></p>
  </section>`);
}

function shuffled(values) {
  const pool = [...values];
  for (let index = pool.length - 1; index > 0; index--) {
    const pick = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[pick]] = [pool[pick], pool[index]];
  }
  return pool;
}

function start(mode, index = -1) {
  let selection = all;
  if (mode === 'case') selection = all.filter(question => question.caseIndex === index);
  if (mode === 'wrong') selection = shuffled(all.filter(question => player.wrong.includes(question.id)));
  if (mode === 'random') selection = shuffled(all).slice(0, 15);
  if (!selection.length) {
    render(`${homeButton}<section class="panel"><h2>目前沒有待複習錯題</h2></section>`);
    return;
  }
  session = {
    mode, index, position: 0, score: 0, locked: false, mistakes: [],
    items: selection.map(question => ({
      ...question,
      choices: shuffled(question.options.map((label, option) => ({ label, correct: option === question.correct }))),
    })),
  };
  enter();
}

function current() {
  return session.items[session.position];
}

function enter() {
  const question = current();
  const previous = session.items[session.position - 1];
  const stage = stageFor(question);
  const showCheckpoint = !previous || (session.mode === 'case' ?
    stageFor(previous) !== stage : previous.caseIndex !== question.caseIndex);
  if (!showCheckpoint) {
    showQuestion();
    return;
  }
  const index = question.caseIndex;
  render(`${homeButton}<section class="panel">${scene(index)}
    <p class="eyebrow">${realms[index][0]} · ${stages[stage]}</p>
    <h2>${realms[index][4][stage]}</h2>${route(index, stage)}
    <p>${heroes[player.hero][0]}：「${heroes[player.hero][3]}」</p>
    <details><summary>查閱案件檔案</summary>${details(index)}</details>
    <p><button class="primary" data-action="question">開始調查</button></p>
  </section>`);
}

function showQuestion() {
  session.locked = false;
  const question = current();
  const stage = stageFor(question);
  render(`<div class="row"><button data-action="leave">返回總部</button>
    <span>${session.score} 題正確 · ${session.position + 1}/${session.items.length}</span></div>
    <section class="panel">
      ${scene(question.caseIndex)}
      <p class="eyebrow">${CASES[question.caseIndex].title} · ${stages[stage]}</p>
      <progress max="${session.items.length}" value="${session.position}" aria-label="關卡進度"></progress>
      <details><summary>查閱案件檔案</summary>${details(question.caseIndex)}</details>
      <h2>${question.q}</h2>
      <div class="opts">${question.choices.map((choice, index) =>
        `<button data-action="answer" data-index="${index}">${String.fromCharCode(65 + index)}．${choice.label}</button>`
      ).join('')}</div>
      <div id="feedback" aria-live="polite"></div>
    </section>`);
}

function playTone(correct) {
  if (!player.sound) return;
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = correct ? 782 : 262;
    gain.gain.value = 0.04;
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.18);
    oscillator.onended = () => audio.close();
  } catch (error) {
    // Audio support is optional.
  }
}

function answer(index) {
  if (session.locked) return;
  session.locked = true;
  const question = current();
  const correct = question.choices[index].correct;
  session.score += Number(correct);
  if (!correct) session.mistakes.push(question);
  const wrong = new Set(player.wrong);
  if (correct) wrong.delete(question.id);
  else wrong.add(question.id);
  player.wrong = [...wrong];
  savePlayer();
  playTone(correct);
  app.querySelectorAll('.opts button').forEach((button, choice) => {
    button.disabled = true;
    if (question.choices[choice].correct) button.classList.add('ok');
    else if (choice === index) button.classList.add('bad');
  });
  const feedback = document.querySelector('#feedback');
  feedback.innerHTML = `<h3>${correct ? '取得線索' : '重新核對線索'}</h3>
    <p><strong>正解</strong> ${question.options[question.correct]}</p><p>${question.explain}</p>
    <button class="primary" data-action="next">下一步 →</button>`;
  feedback.querySelector('button').focus();
}

function next() {
  if (!session.locked) return;
  session.position++;
  if (session.position < session.items.length) enter();
  else finish();
}

function finish() {
  const oldXp = xp();
  const oldLevel = level();
  const score = Math.round(session.score / session.items.length * 100);
  const isCase = session.mode === 'case';
  if (isCase) {
    player.best[session.index] = Math.max(player.best[session.index] || 0, score);
    savePlayer();
  }
  render(`<section class="panel reward"><h2>${score >= 60 ? '任務完成' : '繼續修練'}</h2>
    <p class="score">${score} 分</p><p>${session.score}/${session.items.length} 題正確 · EXP +${xp() - oldXp}</p>
    ${level() > oldLevel ? '<p class="level">升級至 Lv. ' + level() + '</p>' : ''}
    ${isCase && score >= 60 ? seal(session.index, score) + '<p>取得道具 · ' + realms[session.index][2] + '</p>' : ''}
    <div class="row">${homeButton}<button data-action="wrong">錯題救援</button>
    <button data-action="retry">再挑戰</button></div></section>
    ${session.mistakes.map(question => `<section class="panel"><h3>${question.q}</h3>
    <p>正解 · ${question.options[question.correct]}</p><p>${question.explain}</p></section>`).join('')}`);
}

function collection() {
  const complete = realms.every((realm, index) => player.best[index] >= 60);
  const guildSeal = complete ? '<section class="panel reward"><img class="medal" src="assets/seal-8.webp" alt="" width="400" height="400"><strong>皇家公會總章 · 七案全破</strong></section>' : '';
  render(`${homeButton}<h2>榮耀收藏館</h2>${guildSeal}<div class="grid">${realms.map((realm, index) =>
    `<section class="panel reward">
      ${player.best[index] >= 60 ? seal(index, player.best[index]) + '<p>' + realm[2] + '</p>' :
        '<h3>' + realm[1] + '</h3><p>尚未解鎖 · 達 60 分取得</p>'}
      <button data-action="brief" data-index="${index}">查看${realm[0]}</button>
    </section>`).join('')}</div>`);
}

function library() {
  render(`${homeButton}<h2>法規收藏圖鑑</h2>
    <p>法規原文開放課堂查閱。案件破案後，收藏館會同步標記該案的研讀紀錄。</p>
    ${DOSSIERS.map((record, index) => `<details class="dossier">
      <summary>${CASES[index].title} · ${player.best[index] >= 60 ? '已收藏' : '可研讀'}</summary>
      <p>${record.note}</p><ul class="source-list">${links(index)}</ul>
      <p class="muted">${record.pending}</p>
    </details>`).join('')}`);
}

const handlers = {
  home: () => home(),
  heroes: choose,
  choose: index => { player.hero = index; savePlayer(); home(); },
  brief,
  start: index => start('case', index),
  collection,
  library,
  wrong: () => start('wrong'),
  random: () => start('random'),
  sound: () => { player.sound = !player.sound; savePlayer(); home(); },
  question: showQuestion,
  answer,
  next,
  retry: () => start(session.mode, session.index),
  leave: () => { if (window.confirm('離開本次任務？')) home(); },
};
app.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button) handlers[button.dataset.action](Number(button.dataset.index));
});

home(false);
showVersion();
