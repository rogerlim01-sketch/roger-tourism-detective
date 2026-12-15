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
addCoastCases(realms);
const stages = ['初級・辨認線索', '中級・比對證據', '高級・綜合推理', 'BOSS・提交案情'];
const app = document.querySelector('#app');
const saveKey = 'tourismRPGPreview';
const questionVersion = 4;
const clues = [
  ["區分付款要求和付款結果", "找兩種狀態共有的資訊", "想想同名旅客能否共用這一欄", "有座位和有票是兩件事", "先圈出要搭的那一段", "站在旅客角度找等待的起點與終點", "同名不能證明是同一個承辦者", "總額能拆到哪一筆訂單？", "票的產生與傳遞可能隔天", "把四件事從早到晚畫在一條線上"],
  ["先找雙方做決定的時刻", "找能界定範圍的文件", "留意按下付款鍵之前能看到什麼", "比較同一房型的前後版本", "用完以後會如何處理？", "轉傳檔案時哪些日期可能改變？", "客服說的對象和旅客訂的一樣嗎？", "把有沒有和多少錢分開問", "試著將公告放在兩次下單之間", "把回信換成「我知道了」再讀一遍"],
  ["哪份資料留有雙方的意思？", "不同登記各自證明什麼？", "先讓兩個價格用相同單位表示", "多出來的兩人原先怎麼計價？", "哪個識別資訊會因分館而不同？", "先算還沒有調價時應付多少", "有聯絡和有同意差在哪裡？", "把資格與金額分成兩條線", "想想系統可能先扣款再審核", "先算十人依原約定要付多少"],
  ["先讀欄名再看名單", "哪項能追到旅客這一團？", "文件可能提前公布", "保障範圍和事件原因都要對上", "想想哪些公司跨月留在名單上", "找一段期間，看看日期落在哪裡", "這次要確認的是哪一方的意思？", "補件在整個流程的哪一步？", "畫出進入和離開名單的箭頭", "計畫出發和真的出發有什麼不同？"],
  ["先確認雙方查的是同一筆", "把每一次交接畫成箭頭", "找能串起兩套編碼的資料", "想像原本順利入住會花多少", "這封信是誰寄給誰？", "從收錢那一端看進度", "哪一段已經有對方的回覆？", "兩地的鐘顯示相同時間嗎？", "能回報錯誤，代表訊息已到哪裡？", "先算實際淨支出，再和原預算比較"],
  ["證件照片能反映目前狀態嗎？", "區分宣傳窗口與交易對象", "沿著錢流動的方向看", "先標註這句話是誰說的", "今天和出團日之間可能發生什麼？", "想想文件最後要交到哪一端", "找出受誰委託以及款項的下一站", "先決定要還原哪一天的資料", "沿著每篇報導回到原始出處", "兩種情況都會轉帳，差別在哪一步？"],
  ["找出同一項活動的前後版本", "把已返還與另行提出的要求分開", "先追金流再查分工", "別讓更新過的廣告蓋掉舊版", "分清寄送、抵達和閱讀", "一份判決裡可能有很多人說話", "把時間固定在業者提出請求那一刻", "找法院作出決定的段落", "這一次要追的是哪兩個人之間的訊息？", "把兩個事項拆開，各問一次有沒有原始證明"],
  ["想想一天內哪些資料會重複", "區分記者與記者引述的對象", "拍完影片多久才可能分享？", "把停機畫在時間軸中央", "安排工作和做完工作的差別是什麼？", "先找出誰按下錄影鍵", "哪份資料能把天候連到設備反應？", "誰有權說明自己提出的限制？", "空車、排隊和載客要分開標記", "兩個人說的「開了」可能指不同事情"],
  ["同一天可能有許多間房", "事件發生和對外說明可能不同天", "看檔案中列名的參與單位", "把兩組旅客各自的入住期間劃掉", "留意動詞的時間", "檢查有沒有遺漏任何一項", "把兩筆錢各畫一個流向箭頭", "郵件離開寄件人後還有幾步？", "先排除新增項，再找沒有結果的項目", "把金錢和現場狀況分成兩欄"],
  ["誰掌握整團接下來的安排？", "公告上的主體和團名相同嗎？", "把出發、抵達和返程分開", "先區分調查和正式生效", "旅館收到錢後，兩人還有沒有往來？", "款項經過哪幾個步驟才到對方手上？", "原文件涵蓋到什麼時候？", "想想哪些服務是旅客自行加選", "把兩個人當作共用一個錢包", "同一批匯款可能涉及不只一團"],
  ["先想要還原哪一次對話", "把旅客得知消息的那一刻圈起來", "把媒體轉述的兩條說法分開", "先畫出可以列入計算的條件", "同一國可能有很多條航線", "先付出的錢後來有沒有回來？", "把決定當下和事後知道的事分開", "找出兩張票是否買了同一趟車", "每個項目先各自扣回退款", "把截止、作決定、停飛依序標在紙上"],
  ["誰能調閱託運行李的去向？", "想像同一人託運兩件行李", "比較同一地點的預定與實際時間", "改變順序是否等於少去一站？", "旅館能比本人更早拿到行李嗎？", "購買與銀行入帳可能不同天", "一次只更換一個條件", "收到邀請後還有哪一步？", "從午夜切成兩段計算", "分兩次試算，每次只改回一個時間"]
];
const legacyQuestions = installExamItems();
const all = CASES.flatMap((record, caseIndex) =>
  record.questions.map((question, index) => ({
    ...question,
    hint: question.hint || clues[caseIndex][index],
    caseIndex,
    id: question.refs ? caseIndex + '-exam1-' + index : caseIndex + '-v' + questionVersion + '-' + index,
  }))
);
const rescueBank = all.concat(legacyQuestions);
let session;
let originalSave;
let saveBackedUp = false;

function readSave() {
  let data = {};
  try {
    const raw = localStorage.getItem(saveKey);
    if (originalSave === undefined) originalSave = raw;
    data = JSON.parse(raw || '{}') || {};
    if (typeof data !== 'object' || Array.isArray(data)) data = {};
  } catch (error) {
    // A blocked or unreadable store can still play in memory.
  }
  return {
    ...data,
    hero: (typeof data.hero === 'number' || typeof data.hero === 'string') &&
      Number.isInteger(Number(data.hero)) && Number(data.hero) >= 0 &&
      Number(data.hero) < heroes.length ? Number(data.hero) : 0,
    best: Object.fromEntries(Object.entries(data.best || {}).filter(([key, score]) =>
      /^(?:[0-9]|1[01])$/.test(key) && Number.isInteger(score) && score >= 0 && score <= 100)),
    wrong: data.questionVersion === questionVersion && Array.isArray(data.wrong)
      ? [...new Set(data.wrong)].filter(id => rescueBank.some(question => question.id === id)) : [],
    sound: data.sound !== false,
    questionVersion,
  };
}

let player = readSave();

function savePlayer() {
  try {
    // Preserve the original bytes before the deluxe edition first changes a shared save.
    if (!saveBackedUp && originalSave !== null && originalSave !== undefined) {
      const backupKey = saveKey + ':before-deluxe';
      if (localStorage.getItem(backupKey) === null) localStorage.setItem(backupKey, originalSave);
      saveBackedUp = true;
    }
    // Another tab may have completed a case since this screen was opened.
    const latest = readSave();
    const best = { ...latest.best };
    for (const [index, score] of Object.entries(player.best)) {
      best[index] = Math.max(best[index] || 0, score);
    }
    player = { ...player, ...latest, best, hero: player.hero, wrong: player.wrong, sound: player.sound };
    localStorage.setItem(saveKey, JSON.stringify(player));
  } catch (error) {
    document.querySelector('#build').textContent = '此瀏覽器目前無法儲存進度';
  }
}

window.addEventListener('storage', event => {
  if (event.key === saveKey || event.key === null) player = readSave();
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
  app.dispatchEvent(new Event('screen'));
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
  if(index>=7) return coastImage(index,"scene");
  return '<img class="scene" src="assets/realm-' + (index + 1) + '.webp" alt="" width="764" height="252">';
}

function seal(index, score) {
  const tier = score === 100 ? '傳說' : score >= 90 ? '鑽石' : score >= 80 ? '黃金' :
    score >= 70 ? '白銀' : '青銅';
  return '<img class="medal" alt="" src="' + badgeFile(index) + '" width="400" height="400">' +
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
        <progress max="100" value="${xp() === CASES.length * 100 ? 100 : xp() % 100}" aria-label="${xp() === CASES.length * 100 ? '已達最高等級' : '距離下一級的經驗進度'}"></progress>
        ${xp() === CASES.length * 100 ? '<p>已達最高等級 · 皇家大偵探</p>' : ''}
        <div class="row"><button class="primary" data-action="heroes">選擇冒險搭檔</button></div>
      </div>
      <div class="row guild-tools">
        <button data-action="collection">榮耀收藏館</button>
        <button data-action="library">法規圖鑑</button>
        <button data-action="random">隨機挑戰</button>
        <button data-action="wrong">錯題救援 (${player.wrong.length})</button>
      </div>
    </section>
    <nav class="row compass"><a href="#atlas">七境遠征</a><a href="#coast">遠洋五境</a><a href="#ledger">依週次選案</a></nav>
    ${atlas(solved)}`, moveFocus);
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
  if(index>=7) return evidence17(index);
  const record = CASES[index];
  return `${evidence17(index,false)}<small>以下按教材整理，事件細節以來源所載及說法歸屬為限。</small>
    <h3>案情與查核順序</h3><ol>${record.timeline.map(item => '<li>' + item + '</li>').join('')}</ol>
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
  const [realm, , item] = realms[index];
  render(`${homeButton}<section class="panel" data-case="${index}">
    <p class="eyebrow">${realm} · 公會委託</p><h2>${CASES[index].title}</h2>
    ${narrator(index)}${route(index)}
    <p class="exam-label">每案 10 題 · 7 題案件推理 ＋ 3 題法規仿題</p>
    <p>任務道具 · ${item}</p>
    <details><summary>查閱事件來源</summary>${details(index)}</details>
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
  if (mode === 'wrong') selection = shuffled(rescueBank.filter(question => player.wrong.includes(question.id)));
  if (mode === 'random') selection = shuffled(all).slice(0, 15);
  if (!selection.length) {
    render(`${homeButton}<section class="panel"><h2>目前沒有待複習錯題</h2></section>`);
    return;
  }
  session = {
    mode, index, tokens: new Set(), streak: 0, position: 0, score: 0, locked: false, mistakes: [],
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
  render(`<button data-action="leave">返回總部</button><section data-case="${index}" data-stage="${stage}" class="panel ${stage===3?'boss':''}">${scene(index)}
    ${stage===3?'<div class="boss-title">✦ 最終推理 · BOSS ✦</div>':''}
    <p class="eyebrow">${realms[index][0]} · ${stages[stage]}</p>
    <h2>${realms[index][4][stage]}</h2>${route(index, stage)}
    ${talk(stage===0 ? hooks[index] : stage===3 ? '最後一道關卡！卷宗已經備齊，現在由你提交推理。' : heroes[player.hero][3])}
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
    <section class="panel" data-stage="${stage}" data-case="${question.caseIndex}">
      ${scene(question.caseIndex)}
      <p class="eyebrow">${CASES[question.caseIndex].title} · ${stages[stage]}</p>
      <progress max="${session.items.length}" value="${session.position}" aria-label="關卡進度"></progress>
      <details><summary>查閱案件檔案</summary>${details(question.caseIndex)}</details>
      ${session.mode==="case"?cluePouch(question.caseIndex):""}
    ${question.refs ? `<p class="exam-label">導遊執業法規仿題 · ${question.format}<small>四選一　依題設情境選出最適當的答案</small></p>` : ''}
    ${talk(question.q)}${partner(question.caseIndex)}${quickHelp()}<p class="eyebrow">你的判斷</p>
      <div class="opts">${question.choices.map((choice, index) =>
        `<button data-action="answer" data-index="${index}">${String.fromCharCode(65 + index)}．${choice.label}</button>`
      ).join('')}</div>
      <div id="feedback" aria-live="polite"></div>
    </section>`);
}


function answer(index) {
  if (session.locked) return;
  session.locked = true;
  app.querySelector('.aid').remove();
  const question = current();
  const correct = question.choices[index].correct;
  session.streak = correct ? session.streak + 1 : 0;
  session.score += Number(correct);
  if (!correct) session.mistakes.push(question);
  if(correct && session.mode==='case') {
    session.tokens.add(stageFor(question));
    app.querySelector('.pouch').outerHTML=cluePouch(question.caseIndex);
  }
  const wrong = new Set(player.wrong);
  if (correct) wrong.delete(question.id);
  else wrong.add(question.id);
  player.wrong = [...wrong];
  savePlayer();
  guildAudio.tone(correct);
  app.querySelectorAll('.opts button').forEach((button, choice) => {
    button.disabled = true;
    if (question.choices[choice].correct) button.classList.add('ok');
    else if (choice === index) button.classList.add('bad');
  });
  const feedback = document.querySelector('#feedback');
  feedback.innerHTML = `<h3>${session.streak >= 2 ? '✦ ' + session.streak + ' 連擊 · 取得線索' : correct ? '取得線索' : '重新核對線索'}</h3>
    <div class="mine">我的判斷是「${question.choices[index].label}」。</div>
    ${correct ? talk(praise[player.hero]+' '+question.explain,'hit') : talk('先等等，再核對一次。','miss',question.explain)}
    <p><strong>正解</strong> ${question.options[question.correct]}</p>
    ${examSource(question)}
    <button class="primary" data-action="next">下一步 →</button>`;
  burst(correct);
  feedback.querySelector('.answer-note summary, [data-action=next]').focus();
  playLine(feedback.querySelector('.talk'));
}

function next() {
  if (!session.locked) return;
  session.locked = false;
  session.position++;
  if (session.position < session.items.length) enter();
  else finish();
}

function finish() {
  const incomplete = nextPort() !== -1;
  const oldXp = xp();
  const oldLevel = level();
  const score = Math.round(session.score / session.items.length * 100);
  const legalCount = session.items.filter(item=>item.refs).length;
  const legalCorrect = legalCount - session.mistakes.filter(item=>item.refs).length;
  const isCase = session.mode === 'case';
  if (isCase) {
    player.best[session.index] = Math.max(player.best[session.index] || 0, score);
    savePlayer();
  }
  render(`<section class="panel reward" data-reward="${score>=60}"><h2>${score >= 60 ? '任務完成' : '繼續修練'}</h2>
    <p class="score">${score} 分</p><p>${session.score}/${session.items.length} 題正確 · EXP +${xp() - oldXp}</p>
    ${legalCount ? `<p class="exam-label">法規仿題答對 ${legalCorrect} / ${legalCount} 題${legalCount < session.items.length ? '　·　案件推理答對 '+(session.score-legalCorrect)+' / '+(session.items.length-legalCount)+' 題' : ''}</p>` : ''}
    ${level() > oldLevel ? '<p class="level">升級至 Lv. ' + level() + '</p>' : ''}
    ${isCase && score >= 60 ? seal(session.index, score) + '<p>取得道具 · ' + realms[session.index][2] + '</p>' : ''}
    ${isCase ? fullReading(session.index) : ""}
    <div class="row">${isCase && nextPort() === -1 ? replayButton() : isCase && score >= 60 ? `<button class="primary" data-action="brief" data-index="${nextPort()}">下一站 · ${realms[nextPort()][0]}</button>` : ''}
    ${homeButton}<button data-action="wrong">錯題救援</button>
    <button data-action="retry">再挑戰</button></div></section>
    ${session.mistakes.map(question => `<section class="panel"><h3>${question.q}</h3>
    <p>正解 · ${question.options[question.correct]}</p><p>${question.explain}</p>${examSource(question)}${fullReading(question.caseIndex)}</section>`).join('')}`);
  if (isCase && incomplete && nextPort() === -1) finale();
}

function collection() {
  const complete = realms.slice(0,7).every((realm, index) => player.best[index] >= 60);
  const guildSeal = complete ? '<section class="panel reward"><img class="medal" src="assets/seal-8.webp" alt="" width="400" height="400"><strong>皇家公會總章 · 七案全破</strong></section>' : '';
  render(`${homeButton}<h2>榮耀收藏館</h2>${guildSeal}${nextPort()===-1 ? replayButton() : ''}<div class="grid">${realms.map((realm, index) =>
    `<section class="panel reward">
      ${player.best[index] >= 60 ? seal(index, player.best[index]) + '<p>' + realm[2] + '</p>' :
        '<h3>' + realm[1] + '</h3><p>尚未解鎖 · 達 60 分取得</p>'}
      <button data-action="brief" data-index="${index}">查看${realm[0]}</button>
    </section>`).join('')}</div>`);
}

function reviewText(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = String(text ?? '未提供');
  if (className) element.className = className;
  return element;
}

function reviewSources(ids) {
  const list = document.createElement('ul');
  list.className = 'source-list';
  for (const id of Array.isArray(ids) ? ids : []) {
    const item = document.createElement('li');
    const source = LEGAL_SOURCES[id];
    if (Array.isArray(source)) {
      let url;
      try { url = new URL(source[2]); } catch { /* Show missing source below. */ }
      if (url?.protocol === 'https:') {
        const link = reviewText('a', source[0]);
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        item.append(link, reviewText('small', source[1]));
      } else item.textContent = '來源連結無效：' + id;
    } else item.textContent = '待補來源：' + id;
    list.append(item);
  }
  return list;
}

function reviewChecks(value) {
  const labels = {
    officialTextCheck: '官方原文核對', applicabilityCheck: '個案適用性核對',
    answerCheck: '答案解析核對', status: '核對狀態', scope: '適用範圍',
    missingEvidence: '尚缺證據', explanation: '解析', reviewedOn: '核對日期',
    previousStatus: '前次狀態', caseEstablished: '個案事實已確立',
    questionChanged: '原題是否變更', id: '題號', sourceIds: '官方來源',
    note: '補充說明', sources: '參考來源', officialText: '官方原文',
    applicability: '個案適用性', answer: '答案解析',
  };
  const statuses = {
    confirmed: '已完成限定範圍初核', method: '查證方法紀錄', hold: '待核，尚未通過',
    case_evidence_incomplete: '個案證據不足，尚待補件',
    supported_with_scope_limit: '答案有依據，但須遵守適用範圍限制',
    verified_for_listed_scope: '已核對所列範圍的官方原文',
    verified_question_scope: '已核對題目所限定的適用範圍',
  };
  const list = document.createElement('dl');
  list.className = 'review-checks';
  for (const [key, entry] of Object.entries(value || {})) {
    const detail = document.createElement('dd');
    if (key === 'sourceIds' || key === 'sources') detail.append(reviewSources(entry));
    else if (key === 'status' || key === 'previousStatus') {
      detail.textContent = statuses[entry] || '核對狀態尚待說明';
    }
    else if (entry && typeof entry === 'object' && !Array.isArray(entry)) detail.append(reviewChecks(entry));
    else detail.textContent = typeof entry === 'boolean' ? (entry ? '是' : '否') :
      Array.isArray(entry) ? entry.join('、') : String(entry ?? '未提供');
    list.append(reviewText('dt', labels[key] || '補充核對紀錄'), detail);
  }
  return list;
}

async function loadReview(status, containers) {
  try {
    const response = await fetch('legal-review.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const review = await response.json();
    if (!Array.isArray(review.items) || review.items.length !== 70 ||
      new Set(review.items.map(item => item.id)).size !== 70 ||
      review.items.some(item => !/^(0[1-7])-(0[1-9]|10)$/.test(item.id))) {
      throw new Error('查證紀錄不完整');
    }
    // Detached containers belong to an earlier screen; never replace a newer view.
    if (!status.isConnected) return;
    const pending = review.items.filter(item => item.status === 'hold').length;
    status.textContent = '原始法律題共 70 題；' + pending +
      ' 題待核，尚未通過驗收。紀錄日期：' + (review.followUpReviewedOn || review.reviewedOn || '未提供') +
      '。初核與查證方法紀錄均不表示外部個案事實已成立。';
    const names = { confirmed: '範圍限定初核', method: '查證方法紀錄', hold: '待核・未通過' };
    for (const [index, container] of containers.entries()) {
      const items = review.items.filter(item => Number(item.id.slice(0, 2)) === index + 1);
      container.replaceChildren(reviewText('h3', '原始法律題查證檔案 · 10 題'));
      for (const item of items) {
        const card = document.createElement('details');
        card.className = 'review-question';
        card.append(reviewText('summary', item.id + ' · ' + item.question));
        card.append(reviewText('p', '狀態：' + (names[item.status] || '未知狀態・待核'), 'review-status'));
        card.append(reviewText('p', review.statusDefinitions?.[item.status] || '此狀態尚未定義。'));
        card.append(reviewText('p', '原答案（留存供複核）：' + item.answer));
        card.append(reviewText('p', '適用性與解析：' + item.applicabilityAndExplanation));
        card.append(reviewText('h4', '官方來源'), reviewSources(item.sources));
        for (const [key, title] of [['tripleCheck', '三重核對紀錄'], ['latestRecheck', '最新複核紀錄']]) {
          if (item[key] && typeof item[key] === 'object') {
            card.append(reviewText('h4', title), reviewChecks(item[key]));
          }
        }
        container.append(card);
      }
    }
  } catch (error) {
    if (!status.isConnected) return;
    status.replaceChildren(reviewText('p', '逐題查證紀錄載入失敗，無法確認完整性。請重試。'));
    const retry = reviewText('button', '重新載入查證紀錄');
    retry.type = 'button';
    retry.dataset.action = 'reviewRetry';
    status.append(retry);
  }
}

function library() {
  render(`${homeButton}<h2>法規收藏圖鑑</h2>
    <p>關卡採用 36 題原創法規仿題，搭配 84 題案件推理。題型參考 <a href="https://register-exam.tad.gov.tw/tourism/ExamQandAh?y=113" target="_blank" rel="noopener noreferrer">觀光署 113 年導遊執業法規試題 ↗</a>（代號 2201）。下方另存早期 70 題的查證紀錄，未納入計分。</p>
    <div id="review-status" role="status">正在載入 70 題原始法律題查證紀錄……</div>
    ${DOSSIERS.map((record, index) => `<details class="dossier">
      <summary>${CASES[index].title} · ${player.best[index] >= 60 ? '已收藏' : '可研讀'}</summary>
      <p>${record.note}</p><ul class="source-list">${links(index)}</ul>
      <p class="muted">${record.pending}</p>
      <div class="review-items"></div>
    </details>`).join('')}
    ${CASES.slice(7).map((c,n)=>`<details class="dossier"><summary>${c.title} · 事件查核</summary>${evidence17(n+7)}</details>`).join('')}`);
  loadReview(app.querySelector('#review-status'), [...app.querySelectorAll('.review-items')]);
}

const handlers = {
  home: () => home(),
  reduce, focusClue,
  nextLine: () => tell(1),
  previousLine: () => tell(-1),
  restartStory: () => tell(-2),
  replay: finale,
  heroes: choose,
  choose: index => { player.hero = index; savePlayer(); home(); },
  brief,
  start: index => start('case', index),
  collection,
  library,
  reviewRetry: library,
  wrong: () => start('wrong'),
  random: () => start('random'),
  question: showQuestion,
  answer,
  next,
  retry: () => start(session.mode, session.index),
  leave: () => { if (window.confirm('離開本次任務？')) home(); },
};
app.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button && !button.disabled && Object.hasOwn(handlers, button.dataset.action)) {
    handlers[button.dataset.action](Number(button.dataset.index));
  }
});

installDialogue(app);
home(false);
showVersion();
