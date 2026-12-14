'use strict';
const sourceUrls = ["https://udn.com/news/story/7266/9833285","https://www.cna.com.tw/news/ahel/202602120163.aspx","https://udn.com/news/story/7266/9784115?from=udn-relatednews_ch2","https://www.managertoday.com.tw/articles/view/73307","https://dlacp.gov.taipei/News_Content.aspx?n=1C749A1E94FA5646&s=D7793B2923D5E7E6&sms=1197D4334C609B8E","https://news.pts.org.tw/article/705027","https://lawplayer.com/judgment/TPEV%2C115%2C%E5%8C%97%E5%B0%8F%2C3016%2C20261021%2C1_94526049c3a6c3c2aa8caea309c062aa823ba820","https://www.cna.com.tw/news/aloc/202606100212.aspx","https://info.tainan.gov.tw/News_Content.aspx?n=25742&s=8798342","https://www.cna.com.tw/news/aloc/202602230218.aspx","https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=K0110014"];
const parkLaw = 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=K0110018';
const files17 = [
 ['低價機票','聯合報 · 2026/10/23','媒體報導有旅客透過 LINE 群組預付機票款，業者之後宣布停止服務。','付款和實際開票要分開核對。未取得個別訂單、資金紀錄及最終處分。'],
 ['旅宿浴巾','中央社 · 2026/02/12','中央社報導旅客收到須自備大浴巾的通知，並引述觀光署對服務事前揭示的說明。','未取得原始訂房頁與完整交易約定，無法據此判定個別契約責任。'],
 ['包棟住宿','聯合報 · 2026/09/29','旅客反映訂房後被要求補價。報導引述臺中市觀旅局表示，該處未領取旅館業登記證。','補價是旅客陳述，登記情形是報導引述機關說法。未見個案最終裁處書。'],
 ['旅行業異動','經理人 · 2026/11/10','當日報導整理觀光署資料，分列廢止或撤銷執照及停業兩類，分別為 12 家與 36 家。','這是報導當時的統計。動態名單會更新，沒有以新附件回推舊狀態。'],
 ['境外訂房平台','臺北市政府法務局 · 2026/10/22','北市公布當年截至當日涉及 Agoda 的申訴共 405 件，範圍含住宿、機票和其他交易。公告亦提及到店查無訂單的疑慮。','申訴件數不等於違規件數，也不能全算成查無訂房。'],
 ['網紅揪團','公視新聞 · 2024/07/15','有團員向媒體反映烏茲別克行程中的收費及簽證資料問題。','團員陳述尚需比對證照、收款與契約。未以報導認定個人違法。'],
 ['冰河遊船','臺北簡易庭 115 年度北小字第 3016 號 · 2026/10/21（一審裁判轉載）','旅客主張出發前接到冰河船及住宿變更通知。收款旅行社答辯稱已刷退定金共 8 萬元。一審駁回原告之訴。','區分原告主張、被告答辯與裁判主文。未核實上訴或確定狀態。'],
 ['義大遊樂世界設施異常','中央社 · 2026/06/10','高雄義大遊樂世界「極限挑戰」一度暫停運轉。園方表示天雨濕滑，檢查處理後恢復運作。','天候原因與復運情形出自園方說明，沒有主管機關最終調查結論。另查檢查紀錄及有無書面改善通知。'],
 ['臺南旅館衛生稽查','臺南市政府 · 2026/02/23','市府說明，觀旅局與衛生局於 2 月 22 日聯合稽查，要求改善。次日新聞稿內文以「將」說明 12 萬元裁處。','新聞稿可確認機關當時說法。未取得最終裁處書、送達或繳款資料，不能推論已繳清。']
];
function evidence17(i, includeLinks=true) {
  const [title,credit,fact,limit] = files17[i];
  const extra = i===7 ? [[parkLaw,'觀光遊樂業管理規則 §36、37']] : i===8 ?
    [[sourceUrls[9],'中央社 · 同日報導'],[sourceUrls[10],'旅館業管理規則 §29']] :
    i===9 ? [[sourceUrls[11],'交通部公告原文']] :
    i===10 ? [['https://www.nexttv.com.tw/NextTV/News/Home/Life/2026-04-27/2327700.html','壹電視 · 旅客說法'],[LEGAL_SOURCES.foreign2016[2],'國外旅遊定型化契約應記載及不得記載事項']] :
    i===11 ? [[LEGAL_SOURCES.foreign2016[2],'國外旅遊定型化契約應記載及不得記載事項']] :
    DOSSIERS[i].sources.map(id=>[LEGAL_SOURCES[id][2],LEGAL_SOURCES[id][0]]);
  return `<aside class="proof"><strong>${title} · 事件查核</strong><p>${fact}</p>
  <a target="_blank" rel="noopener noreferrer" href="${sourceUrls[i>=9?i+2:i]}">${credit} ↗</a>
  <p class="limit">證據界線｜${limit}</p>
  ${includeLinks?extra.map(([url,name])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join('　'):''}</aside>`;
}
// A quest contains a case reference, a classroom deliverable, and reasoning checks.
// The first option is correct in source order only. The UI shuffles every round.
const weeks = [
 ['辨認現場問題',4,'用一句話寫下旅客向櫃檯求助時，要先確認的事。',
 ['旅客出示確認信，櫃檯卻查不到訂單。先釐清什麼？','入住日期、姓名與雙方訂單編號','平台的年度營收','旅客曾經住過幾間飯店','先確認雙方搜尋的是同一筆預訂。']],
 ['改寫 AI 提問',0,'寫出包含情境、任務、內容和格式的提問。',
 ['哪個提問最方便查核？','旅客已付款但無票號，請以表格列出待查資料及查詢對象','幫我寫一篇很長的機票介紹','請直接判斷誰一定有罪','說清楚已知狀況、需要什麼、如何呈現，才能逐項驗證。']],
 ['破解數字陷阱',4,'把一項過度推論改成有來源的句子。',
 ['若 AI 把 405 件全寫成到店無房，該怎麼修正？','405 件涵蓋多種旅遊交易','405 家旅館遭裁罰','405 名旅客已獲退款','市府統計的單位和範圍都要保留。']],
 ['找對主管機關',2,'列出查核旅宿登記的機關與官方查詢入口。',
 ['想核對臺中這處住宿當時的登記狀態，最適合向誰查？','臺中市政府觀光旅遊局','信用卡客服','訂房網站的評論者','向地方主管機關核對名稱、地址與當時登記資料。']],
 ['新人三項提醒',1,'寫三句可以直接對訂房旅客說的提醒。',
 ['哪組提醒最能減少服務認知落差？','看房型說明、問清用品、留存確認內容','只看星等、人氣和折扣','先付款、刪對話、到店再問','保留訂房時的揭示，日後才能比較。']],
 ['新聞查證',9,'在交通部公告裡找出處分範圍。',
 ['想核對富國島事件的處分，要先看哪份資料？','交通部公告','旅行團廣告','旅客留言','查公告的處分對象和適用期間。']],
 ['住宿身分辨識',2,'核對住宿名稱、地址與旅宿登記。',
 ['平台標成民宿，可以直接確認是哪一種登記嗎？','要比對官方登記類別及地址','可以，平台標籤就是登記證','只要能包棟就屬合法民宿','廣告用語不能取代主管機關登記。']],
 ['期中個人報告',1,'用三分鐘介紹一個觀光工作及新手提醒。',
 ['報告中哪種說明能讓同學追查依據？','展示原始提問、官方資料與自己的修正','只放 AI 的結論','只貼一張沒有日期的截圖','讓聽眾能重做你的查證步驟。']],
 ['期中複習挑戰',3,'複習任務｜把公告日期與查詢日期分欄記錄。',
 ['新附件和舊新聞的家數不同，應怎麼處理？','先核對日期、版本和異動分類','挑數字大的那份','將兩份家數直接相加','名單會更新，兩個時間點也可能列到同一業者。']],
 ['低價機票追蹤',0,'分辨付款、訂位及開票三個階段。',
 ['哪項最能核對該旅客的電子機票有沒有實際開立？','向航空公司核對旅客資料及電子票號','只比對轉帳金額','只看群組內的優惠海報','有付款證明仍需核對個別開票狀況。']],
 ['申訴證據整理',4,'整理旅客、平台與旅店各自掌握的證據。',
 ['哪一組資料最適合重建訂房流程？','確認信、付款明細與旅店回覆時間','飯店外觀與周邊景點','同平台的其他旅客星等','對照交易識別資料及每個時間點的回覆。']],
 ['追查招攬關係',5,'畫出招攬、收款和實際承辦者的關係。',
 ['查到有人自稱持有領隊證，下一步要查什麼？','核對證照、承辦旅行業及收款人','直接判定其有旅行業執照','直接判定收費構成犯罪','個人證照與實際承辦單位是不同問題。']],
 ['法庭卷宗解讀',6,'找出主文與抗辯的差別。',
 ['判決記載 8 萬元已刷退的說法，應標在哪裡？','收款旅行社的答辯','主文命令另付 8 萬元','已確定的二審判決','查事實及理由中被告答辯，主文則是駁回原告之訴。']],
 ['高空停機之謎',7,'期末第 4 頁｜拆成兩個爭點，各寫依據與缺少的證據。',
 ['天雨濕滑是誰的說明？','園方經中央社轉述的說明','司法判決的認定','政府最終調查結論','事件發生與原因認定要分開。'],
 ['檢查義務與復運條件要分開查，哪組資料最合適？','業者檢查紀錄及主管機關檢查結果','票價及排隊時間','停機影片的按讚數','分別對照管理規則第 36、37 條。'],
 ['要確認設施能不能重新使用，應先查什麼？','主管機關檢查是否認定不合規定或有危險之虞','是否有人上傳影片','設施當天是否售票','停機事實不能單獨替代主管機關檢查結果。']],
 ['十二萬元的證據',8,'期末第 5 頁｜保留 AI 原句，查原文，再寫修正理由。',
 ['依市府說明，哪些單位聯合到場？','觀旅局與衛生局','法院與旅行社','航空公司與地政事務所','2 月 22 日聯合稽查，2 月 23 日發布說明。'],
 ['AI 說只要接受檢查就一定罰 12 萬元，你怎麼看？','還要看違規情形及裁處依據','只需把新臺幣改成美元','罰鍰一律按住房人數計算','請把檢查規定、個案處分和已付款證明分開。'],
 ['哪句最符合市府新聞稿內文？','市府當時表示將裁處 12 萬元','業者已繳清 12 萬元','每位房客已收到 12 萬元','「將裁處」不能當成收款證明。']],
 ['改善提案',7],
 ['結案發表',7]
];

const hooks = [
 '飛艇快離港了，旅客手上只有收據。你會先找哪份紀錄？',
 '門口貼了新告示，但旅客說訂房時沒見過。陪我翻翻舊資料吧。',
 '兩張報價單，同一棟莊園。我去找登記資料，你來核對價格。',
 '先別把商會名單上的名字都劃掉。你看，每一欄的標題都不一樣。',
 '旅客的信箱有訂單，旅店的帳簿卻空了一格。我們從哪裡追？',
 '有人招攬、有人收錢，還有人帶路。你能把這幾個角色分清楚嗎？',
 '冰河船從行程表消失了。把日期排好，我們再來看判決。',
 '等等，這句話是誰說的？先把園方說法和檢查結果分開。',
 '你看這個「將」字。差一個字，案卷裡能寫下的結論就不一樣。'
];
const praise = ['這條線索接上了！','兩份資料對得起來了。','抓到關鍵了，搭檔！','證據到手，繼續追！','你找出了那個容易忽略的細節。','這一筆，記進調查簿！'];
function talk(line,style='') {
  const [name,role] = heroes[player.hero];
  return `<div class="talk ${style}">${portrait(player.hero)}<div><small>${name} · ${role}｜遊戲對話</small><p>${line}</p></div></div>`;
}
function burst(good) {
  const node=app.querySelector('.talk.hit,.talk.miss');
  if (!node || !good || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let k=0;k<12;k++){
    const star=document.createElement('i');
    star.setAttribute('aria-hidden','true');
    star.textContent='✦';
    star.style.cssText='--angle:'+k*30+'deg;--distance:'+(32+Math.random()*45)+'px';
    node.append(star);
  }
}
const bookKey='guild:semester:1';
function readBook(){
  try {
    const data=JSON.parse(localStorage.getItem(bookKey));
    return Array.isArray(data)? data.filter(i=>Number.isInteger(i)&&weeks[i]):[];
  } catch {return [];}
}
const passed = new Set(readBook());
let quest, temporary=false;
function graduate(){return passed.size===weeks.length && nextPort()===-1;}
function missionDoor(){
  return `<div class="dispatch desk"><button class="primary" data-action="board">✦ 週任務公會　${passed.size}/17</button>
    ${graduate()?'<button data-action="replay">全學期回顧</button>':'<small><a href="#coast">前往遠洋五境 ↓</a> · <a href="#ledger">按週次選案</a></small>'}</div>`;
}
function board(){
  render(`${homeButton}<h2>週任務公會 · ${passed.size} / 17</h2>
    <p>自由選週。每關答對才能前進，答錯可查看卷宗再試。週印記與冒險主線分開計算。</p>
    <progress value="${passed.size}" max="17" aria-label="週任務進度"></progress>
    ${graduate()?'<button class="primary" data-action="replay">全學期回顧</button>':'<p class="muted">集滿 17 週印記和冒險主線的 12 枚勳章，解鎖學期終章。</p>'}
    ${[0,9,13].map((start,g)=>`<h3>${['見習偵探','實案調查','終章委託'][g]}</h3><div class="grid weekgrid">${weeks.map(([name,id],i)=>i>=start && i<[9,13,17][g]?
      `<button data-action="week" data-index="${i}" class="${passed.has(i)?'cleared':''}"><small>第 ${i+1} 週　${passed.has(i)?'✓ 已取得印記':'◇ '+(i>=15?3:weeks[i].length-3)+' 關'}</small><br>${name}</button>`:'').join('')}</div>`).join('')}`);
}
let chosenFile=7;
try {
  const savedId=Number(localStorage.getItem('guild:reportCase') ?? 7);
  if(Number.isInteger(savedId) && files17[savedId]) chosenFile=savedId;
} catch {}
function week(i){
  const lesson=i>=15?finalQuest(i,chosenFile):weeks[i];
  quest={i,step:0,streak:0,lesson};
  promptQuest();
}
function promptQuest(){
  const {i,step}=quest;
  const [name,id,task,...questions]=quest.lesson;
  const [q,a,b,c]=questions[step];
  quest.choices=shuffled([a,b,c]);
  quest.locked=false;
  render(`<div class="row"><button data-action="board">回週任務</button><span>第 ${i+1} 週 · ${step+1} / ${questions.length}</span></div>
  <section data-case="${id}" class="panel quest-room" style="--land:url(assets/realm-${[1,2,3,4,5,6,7,8,2,1,3,7][id]}.webp)">
    ${i>=15?`<label>本次調查案件 <select id="reportCase" ${step?'disabled':''}>${files17.map(([title],n)=>`<option value="${n}" ${id===n?'selected':''}>${title}</option>`).join('')}</select></label>`:weekCases(i)}<div class="quest-heading"><small>公會委託　✦　${step+1} / ${questions.length}</small><h2>${name}</h2></div>
    ${talk(step===0?hooks[id]:step===1?'第二份卷宗送到了。這次換你帶路。':'最後一關！想清楚，哪些話我們有證據能說？')}
    <details class="casefile"><summary>翻開真實卷宗 · ${files17[id][0]}</summary>${evidence17(id)}</details>
    <h3>${q}</h3>${partner(id)}${quickHelp()}<p class="eyebrow">你要怎麼回答？</p>
    <div class="opts">${quest.choices.map((v,n)=>`<button data-action="reply" data-index="${n}">▸ ${v}</button>`).join('')}</div>
    <div id="feedback" aria-live="polite"></div></section>`);
}
document.addEventListener('change',event=>{
    if(event.target.id!=='reportCase') return;
    chosenFile=Number(event.target.value);
    try {localStorage.setItem('guild:reportCase',String(chosenFile));} catch {}
    week(quest.i);
  });
function reply(n){
  if(quest.locked) return;
  quest.locked=true;
  app.querySelector('.aid').remove();
  const {i,step}=quest;
  const [,id,,...questions]=quest.lesson;
  const [,answer,,,why]=questions[step];
  const good=quest.choices[n]===answer;
  quest.streak=good?quest.streak+1:0;
  app.querySelectorAll('.opts button').forEach((b,k)=>{b.disabled=true;if(k===n)b.classList.add(good?'ok':'bad');});
  guildAudio.tone(good);
  const last=step===questions.length-1;
  const wrap=app.querySelector('#feedback');
  wrap.innerHTML=`<div class="mine">我選「${quest.choices[n]}」。</div>${talk(good?praise[player.hero]+' '+why:'等等，這個推論還有缺口。'+why,good?'hit':'miss')}
    ${good&&quest.streak>1?`<strong class="level">✦ ${quest.streak} 連擊</strong>`:''}
    ${good?'':evidence17(id)}
    <button class="primary" data-action="${good?'advance':'redo'}">${good?(last?'領取週印記':'追查下一條線索'):'重新判讀'}</button>`;
  burst(good);
  wrap.querySelector('button').focus();
}
function advance(){
  const {i}=quest;
  if(++quest.step < quest.lesson.length-3) return promptQuest();
  const first=!graduate();
  passed.add(i);
  readBook().forEach(v=>passed.add(v));
  try {localStorage.setItem(bookKey,JSON.stringify([...passed]));} catch {temporary=true;}
  const next=weeks.findIndex((_,n)=>!passed.has(n));
  render(`<section class="panel reward" data-reward="true"><div class="weekseal">✦<br>W${String(i+1).padStart(2,'0')}</div>
    <h2>印記入手 · ${weeks[i][0]}</h2><p>${passed.size} / 17 週</p>
    ${temporary?'<p>瀏覽器未允許儲存，本次進度僅在此頁保留。</p>':''}
    ${talk('這份委託完成了！帶回課堂的任務是……')}
    <p>${quest.lesson[2]}</p>
    <div class="row">${next>=0?`<button class="primary" data-action="week" data-index="${next}">前往第 ${next+1} 週</button>`:''}
    <button data-action="board">回週任務</button>${homeButton}</div></section>
    ${evidence17(quest.lesson[1])}`);
  if(first && graduate()) finale();
}

function partner(i){
  const cues=[
    '把付款、訂位、開票分成三格。你手上的證明能填哪一格？',
    '如果今天的網頁和訂房時不同，你會相信哪一天的截圖？',
    '沿兩條路找。價格看訂房往來，營業身分看地址和登記。',
    '先讀表頭，再看更新日期。兩個名單可能根本沒有在數同一件事。',
    '把平台確認信和旅館回覆並排，找找能對上同一筆訂單的欄位。',
    '拿筆圈出三個人：招攬者、收款者、承辦者。證據能把他們連起來嗎？',
    '判決裡的「主張」「答辯」「主文」各有主人。把說話的人找出來。',
    '沿著兩條線找：業者怎麼檢查？主管機關又做了什麼認定？',
    '替每份文件寫上日期。預告要做、正式作成、實際繳納分別要看什麼？'
  ];
  return `<details class="whisper"><summary>✧ 問搭檔 · 我漏掉了什麼？</summary>
    <div class="mine">我有點卡住了。你會從哪裡查起？</div>
    ${talk(heroes[player.hero][3]+' '+(cues[i] || hooks[i]))}</details>`;
}
