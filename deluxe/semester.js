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
    i===9 ? [] :
    i===10 ? [[LEGAL_SOURCES.foreign2016[2],'國外旅遊定型化契約應記載及不得記載事項']] :
    i===11 ? [[LEGAL_SOURCES.foreign2016[2],'國外旅遊定型化契約應記載及不得記載事項']] :
    DOSSIERS[i].sources.map(id=>[LEGAL_SOURCES[id][2],LEGAL_SOURCES[id][0]]);
  return `<aside class="proof"><strong>${title} · 事件查核</strong><p>${fact}</p>
  <a target="_blank" rel="noopener noreferrer" href="${sourceUrls[i>=9?i+2:i]}">${credit} ↗</a>
  <p class="limit">證據界線｜${limit}</p>
  ${includeLinks?extra.map(([url,name])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join('　'):''}</aside>`;
}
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
// Original classroom summaries. The full publication stays at the publisher's URL.
const caseReadings = [
  ['新聞','先存票款，等到出發前才開票',
    '受訪旅客說，朋友邀她加入銷售機票的群組。群內提供折扣，買方可以先匯款，等確定日期再提出開票需求。這讓付款和實際拿到機票之間隔了一段時間。',
    '業者後來在群內提到資金周轉困難。有人反映第二次購買時，收款帳戶和第一次不同。記者也向觀光署詢問，署方當時表示尚未收到相關檢舉。帳戶變動值得追查，但不能代替調查結果。'],
  ['新聞','訂房後才得知要自備浴巾',
    '旅客在社群分享，飯店寄來的通知同時提到一次性備品和大浴巾。旅客原以為房內會備妥浴巾，看到通知才發現得自己帶。另有網友貼出旅宿現場的告示。',
    '觀光署接受訪問時談到必要用品和訂房前的說明。要還原這筆交易，得先找到旅客付款前看見的頁面，再和訂房後收到的通知比對。不同旅宿的照片不能混成同一筆證據。'],
  ['新聞','過年包棟訂妥後，旅客收到補價通知',
    '旅客表示，五月上網安排農曆年住宿，十二人預計住兩晚，當時談的總價是七萬七千元。後來業者又要求補三萬三千五百五十元，雙方對原本的價格發生爭議。',
    '報導另外查到經營資格的問題。即使找到了登記資料，仍要回到報價、雙方確認訊息及變更通知，才能釐清當時談定的住宿條件。遊戲中的加人費試算是延伸練習。'],
  ['新聞','同一張旅行社名單裡，有不同的異動原因',
    '年底旅遊旺季之前，媒體整理觀光署發布的旅行業異動資料。讀者看到熟悉的公司名稱時，首先要辨認它出現在哪一個分類，以及資料反映的是哪一個時間點。',
    '報導另列出解散或註銷稅籍等情形。各欄統計的對象不同。已經報名的旅客，還需要用契約上的公司名稱核對個別行程，不能把某一類的家數視為取消出團數。'],
  ['公告','平台顯示訂房成功，櫃檯卻查不到',
    '臺北市消保官整理境外平台消費申訴。旅客可能拿著確認資訊抵達飯店，櫃檯卻找不到訂單。訂房流程可能經過第三方轉售，平台傳送、供應商接收和飯店建檔是不同環節。',
    '消保官提醒，先辨別通知是受理申請還是確認訂房，再向飯店核對入住資料。若現場無法入住，應保留聯絡紀錄、替代住宿支出和後續退款資料，方便逐筆確認。'],
  ['新聞','網紅揪團出國，誰負責收款和簽證？',
    '受訪團員說，因朋友參加過，便跟著網紅招募的團體前往烏茲別克。旅途中陸續遇到費用爭議，也有人反映簽證上的姓名或性別有誤，出入境因此受影響。',
    '公視另訪問業界和學者，討論旅行業管理。調查這一團時，要分開看個人出示的資格、團費收給誰，以及實際安排旅程的單位。一般制度的說明不能當成本案的處分結果。'],
  ['裁判','紐西蘭冰河遊船取消後的求償爭議',
    '兩名旅客主張，各自刷卡付了四萬元定金，預定參加紐西蘭行程。出發前收到通知，原訂的冰河船沒有訂到船位，住宿地點也要更動。旅客表示無法接受，後續提起訴訟。',
    '閱讀裁判時，先找旅客向哪兩家公司提出請求，再看各方如何說明訂位和退費。被告所稱已退款與原告另外提出的損害賠償不同。文末連結提供法律人轉載的裁判內容。'],
  ['新聞','義大「極限挑戰」運轉中暫停',
    '中央社報導，上午有遊客搭乘設施時短暫受困，約一分多鐘。事件發生時正在下雨。遊客經歷的停頓時間，與園方後續檢查到重新開放之間的時間需要分開記錄。',
    '園方在聲明中把異常歸因於雨天造成接觸面濕滑。若要追查後續，應分別核對設備日誌、檢查結果和主管機關文件，不能把園方對媒體的回應當成第三方鑑定。'],
  ['公告','臺南旅館衛生爭議與聯合稽查',
    '媒體揭露旅館衛生疑慮後，臺南市府安排跨局處到場，逐項確認現場缺失。市府隔天說明稽查情況，並表示將增加稽查及不定期複查。',
    '公告談到的裁處金額引起注意。閱讀時要分清楚機關預告的處理方向、後來有沒有正式作成處分，以及業者是否完成改善。新聞稿沒有附上後續各項結果。'],
  ['公告','富國島旅行團接待中斷後的處置',
    '春節期間，赴越南富國島的旅行團在當地遇到接待問題。觀光署兩度派員查處，交通部在公告中說明旅行社欠款及履行服務的困難。',
    '公告也提到尚未出發的訂團旅客，可就退款或轉由其他旅行社接手等安排進一步處理。對已在當地的人，則要逐一查明哪些服務中斷、誰先墊款、後來有無退還。'],
  ['新聞','西葡團取消，另外買的機票怎麼辦？',
    '旅客表示，她原本打算從洛杉磯飛往里斯本會合，長程機票自行購買。出發前一週，她因中東戰事詢問行程，得到暫無變動的答覆。兩天後，她卻接獲人數不足的取消通知。',
    '旅客反映，退款涉及門票、住宿與行程中的機票費用，另外還有自行訂票的改期成本。兩部分要分開核對。戰事是旅客先前詢問的背景，與她轉述的取消理由不同。'],
  ['新聞','挪威追極光之旅，旅客和行李各有一條時間線',
    '參加挪威十二日團的旅客返臺後受訪，提到航班誤點、行李問題，以及實際活動與預期不符。要還原行程，得先分清旅客抵達、行李送到及團體出發的時間。',
    '旅行社表示已提供部分補償，仍會和旅客協調，也考慮向航空公司求償。這些回應尚不能說明每位團員的處理結果。遊戲裡用來推算時間的數字屬於假設情境。']
];

// Week 15: verified news video, separate from the article reading control.
function caseVideo(i) {
  if (i !== 8) return '';
  return `<details class="answer-note" data-video="week15">
    <summary>▶ 案件影片（公視新聞）</summary>
    <article class="reading">
      <h3>一晚6千旅館見蟑螂屍體 台南觀旅局派員稽查</h3>
      <div class="credit">公視晚間新聞 · 2026/02/22</div>
      <iframe title="公視新聞：臺南旅館衛生疑慮" src="https://www.youtube-nocookie.com/embed/kgs1Jo12hvg" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:8px;background:#000"></iframe>
      <p><a class="original" href="https://www.youtube.com/watch?v=kgs1Jo12hvg" target="_blank" rel="noopener noreferrer">無法播放？在 YouTube 觀看原始影片 ↗</a></p>
      <p><a href="https://www.youtube.com/watch?v=y9ja7QXlIxk" target="_blank" rel="noopener noreferrer">台視同一案件報導 ↗</a></p>
      <p>查證任務：區分旅客的衛生疑慮、聯合稽查的事實及正式裁處的證據。</p>
    </article>
  </details>`;
}

function fullReading(i, explanation='') {
  const [kind,heading,opening,followup]=caseReadings[i];
  const [,credit,fact,limit]=files17[i];
  const url=sourceUrls[i>=9?i+2:i];
  return `<details class="answer-note" data-reading="${i}">
    <summary><span>顯示全文</span><span>收合全文</span></summary>
    ${explanation ? `<p class="reason">${explanation}</p>` : ''}
    <article class="reading">
      <small>第 ${i+1} 案 · ${kind}整理</small>
      <h3>${heading}</h3>
      <div class="credit">來源　${credit}</div>
      <a class="original" target="_blank" rel="noopener noreferrer" href="${url}">閱讀${kind}全文${kind==='裁判'?'（轉載）':''} ↗</a>
      <p>${opening}</p><p>${fact}</p><p>${followup}</p>
      <h4>還有哪些事需要查證？</h4><p>${limit}</p>
      <small>以上為教學整理。原文在來源網站另開分頁，返回後可繼續作答。</small>
    </article>
  </details>${caseVideo(i)}`;
}

function talk(line,style='',explanation='') {
  const control = fullReading(current().caseIndex,explanation);
  const [name,role] = heroes[player.hero];
  return `<div class="talk ${style}">${speaker(portrait(player.hero),heroes[player.hero][2])}<div><small>${name} · ${role}</small><p>${line}</p></div>${control}</div>`;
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

const chronicles = [
  ['旅客在群組裡看見優惠機票，先把錢付了。你猜，付款成功後，手上就一定有機票嗎？','業者後來宣布停止服務。有人擔心旅程受影響，現在最要緊的是查清每張票到底開了沒有。','先拿付款紀錄，再找航空公司核對電子票號。','付款明細','開票紀錄'],
  ['房間訂好了，旅客才收到通知，行李裡得多塞一條大浴巾。旅館提到環保政策，這和旅客原先的理解有落差。','觀光署回應，旅宿應事前說清楚服務內容。我想知道，訂房當下旅客究竟看到了哪些說明？','找出當時的房型頁面，再查一次性用品清單。','訂房頁面','用品清單'],
  ['一家人想包棟過年。據旅客說，價格早就談好了，後來業者又要求補差額。','媒體追查時，又引出旅宿登記問題。原來這份卷宗裡，藏著價格與營業資格兩條線。','把報價與對話排在一起，再拿地址查旅宿登記。','原始報價','登記資料'],
  ['準備出國前，旅客發現旅行社的名字上了異動名單。你會先看名字，還是先看表頭？','同一篇報導提到停業，也提到廢止或撤銷執照。名單還會更新，當時的狀態和今天可能不同。','核對公告日期、公司全名和異動類別，再問這一團怎麼安排。','異動名單','出團通知'],
  ['手機上有訂房確認信，飯店櫃檯卻找不到訂單。這種爭議出現在臺北市政府的消費提醒裡。','平台與飯店之間可能還有供應商。要追出訂單在哪裡中斷，得把每一手留下的紀錄接起來。','從入住日期、訂單編號和旅店回覆開始追。','確認信','旅店回覆'],
  ['有旅客跟著網紅去烏茲別克旅行。回來後，團員向媒體反映收費與簽證資料的問題。','誰在招攬、誰拿到款項、誰承辦行程？光看網紅的自我介紹，還拼不出完整的關係。','追查收據上的名字與實際承辦單位，對照團員的說法。','收款證明','承辦契約'],
  ['兩位旅客期待著紐西蘭的冰河遊船。依他們在法庭上的說法，出發前收到了行程和住宿變更的通知。','旅行社答辯稱已刷退定金，旅客另行求償。一審駁回原告之訴。這份判決裡，有三種聲音得聽清楚。','先讀旅客主張，再讀業者答辯，最後核對法院主文。','變更通知','裁判主文'],
  ['高雄義大遊樂世界的「極限挑戰」在運轉中停了下來。遊客想知道發生了什麼，園方也出面說明。','園方表示天雨濕滑，檢查處理後恢復運作。這是園方的說法，卷宗裡還缺主管機關最後的調查結論。','查當天的檢查紀錄，再找有沒有主管機關的書面通知。','值班日誌','檢查文件'],
  ['臺南一家旅館出現衛生疑慮，市府派員聯合稽查，要求改善。隔天，大家都盯著新聞裡的十二萬元。','我反覆讀了新聞稿，發現金額前有一個「將」字。從公布裁處方向，到正式裁處和繳款，每一步都有不同的文件。','把市府說明、裁處書和繳款證明依序排好，看看缺哪一份。','稽查紀錄','市府公告'],
  ['春節到越南富國島旅行，部分旅客卻遇上地接社沒有接待的狀況。原本安排好的服務出了問題。','觀光署查處後，交通部公布美加國際旅行社當時停止經營旅行業業務三個月。至於每位旅客多花了多少錢，得逐筆核對。','查公告的對象和期間，再看個人代墊的單據。','處分公告','支出收據'],
  ['旅客說，原本要去西班牙和葡萄牙，出發前五天才收到取消通知，還有一筆近兩萬元的費用爭議。','旅客原先擔心戰事影響，後來接到的通知則說人數不足。業者當時未向媒體回應，真正原因仍待確認。','找出取消通知，核對最低成團人數，再請業者列出費用憑證。','取消訊息','費用明細'],
  ['一趟挪威極光之旅，旅客回來後卻談起誤點、沒到的行李，還有與原訂內容不同的行程。','旅行社表示仍在協調。班機何時抵達、行李送到哪裡、旅程如何調整，需要分別追蹤。','把班機和行李各畫一條時間線，再核對原訂的行程表。','行李條碼','行程對照表']
];

function testimony(i, page) {
  const labels=['事件起因','後續發展','調查方向'];
  return `<div class="chapter">${labels[page]}　${page+1} / 3</div>
    <p class="speech">${chronicles[i][page]}</p>${fullReading(i)}
    <div class="row">${page ? '<button data-action="previousLine">上一段</button>' : ''}
    ${page<2 ? `<button data-action="nextLine">${page?'該查什麼？':'後來呢？'} ▸</button>` :
    '<button data-action="restartStory">重看案情</button>'}</div>`;
}
function tell(delta) {
  const panel=app.querySelector('.testimony');
  const page=Math.max(0,Math.min(2,Number(panel.dataset.page)+delta));
  finishLine();
  panel.dataset.page=page;
  panel.innerHTML=testimony(Number(panel.dataset.file),page);
  panel.querySelector('.row button:last-child').focus({preventScroll:true});
  playLine(panel.closest('.reader'));
}
function narrator(i) {
  return `<div class="story-stage">
    ${scene(i)}
    <div class="reader">${speaker('<img src="assets/iris.webp" alt="伊莉絲" width="620" height="620">','iris')}
    <div><strong>伊莉絲 · 公會說書人</strong>
    <div class="testimony" aria-live="polite" data-page="0" data-file="${i}">${testimony(i,0)}</div></div></div>
  </div>`;
}
function cluePouch(i) {
  const tokens=[...session.tokens];
  const names=[chronicles[i][3],chronicles[i][4],'推理筆記',realms[i][2]];
  return `<div class="pouch" aria-label="本次調查進度">${names.map((name,k)=>
    `<span class="${tokens.includes(k)?'earned':''}">${tokens.includes(k)?'◆':'◇'} ${name}</span>`).join('')}</div>`;
}
