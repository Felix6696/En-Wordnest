'use strict';
// Home/profile are views over the existing notebook, not separate copies of its words.
let appScreen=location.hash==='#index'?'index':['#study','#daily'].includes(location.hash)?'study':location.hash==='#profile'?'profile':'landing';
const readingIssues=[
 {
  "title": "The Map with a Missing Stop",
  "tag": "CITY & ACCESS",
  "en": "When the town published its new bus map, the route to the hospital looked wonderfully simple. A blue line ran from the station to a stop beside the main entrance. Yet on Monday morning, Nina watched three passengers get off there and walk back along the road they had just travelled. She folded the map and followed them.\n\nThe hospital stood on a hill. Although the official stop was closer to the door, reaching it meant climbing a steep flight of steps. The previous stop was farther away on paper, but a level path connected it to a side entrance. For someone pushing a wheelchair, the longer route was actually the easier one.\n\nNina worked at the station information desk. Instead of crossing out the official stop, she drew a second line and labelled it “without steps.” A week later, a visitor thanked her for leaving both routes on the map. He was happy to climb the steps himself; what he needed was a different route for the journey home with his father.",
  "zh": "镇上公布了新公交地图，去医院的路线看上去再简单不过：一条蓝线从车站直通正门旁的站点。可是周一早上，妮娜看见三名乘客在那里下车，又沿来路往回走。她收起地图，跟了上去。\n\n医院在山坡上。官方标注的车站虽然离门口更近，下车后却要爬一段陡峭的台阶。前一站在图上更远，却有一条平路通往侧门。对推轮椅的人来说，更远的路其实更好走。\n\n妮娜在车站问讯处工作。她没有划掉原来的站点，而是另外画了一条线，标上“无台阶”。一周后，一位访客感谢她保留了两条路线。他自己不介意爬台阶；他需要的是接父亲回家时能走的另一条路。",
  "terms": [
   [
    "route",
    "路线"
   ],
   [
    "steep",
    "陡峭的"
   ],
   [
    "level",
    "平坦的"
   ],
   [
    "entrance",
    "入口"
   ]
  ]
 },
 {
  "title": "What the Receipt Left Out",
  "tag": "WORK & VALUE",
  "en": "A customer placed a broken lamp on the counter and asked for an estimate. Mara examined the base, tightened a loose connection and handed the lamp back. The light came on immediately. When she named her price, the customer looked surprised. He had expected to pay for an hour of work, not for a repair that took less time than making a cup of tea.\n\nRather than argue, Mara opened a drawer. Inside were several similar connections that had failed in different ways. One had been damaged by heat; another had gradually worn away. As an apprentice, she explained, she used to replace parts until the lamp worked. These days she knew which part to examine first.\n\nThe customer paid, but his question stayed with her. The next morning, she changed the wording on her receipts. Where it had once said simply “repair,” it now said “finding the fault and fixing it.” The price remained the same. What changed was the part of the job that people could see.",
  "zh": "一位顾客把坏台灯放在柜台上，请玛拉估价。她检查底座，拧紧一处松动的连接，再把灯递回去。灯立刻亮了。听到报价，顾客有些吃惊。他本以为这个价钱对应一小时的工作，而这次维修比泡杯茶还快。\n\n玛拉没有争辩，而是拉开一个抽屉。里面放着几个相似的连接件，各有各的坏法：一个被高温损坏，另一个则是慢慢磨损的。她解释说，做学徒时，她常常逐个更换零件，直到灯亮起来。如今她知道该先检查哪里。\n\n顾客付了钱，但他的问题一直留在玛拉心里。第二天早上，她改了收据上的措辞。原先只写“维修”的地方，现在写着“查明故障并修复”。收费并没有变。变的是，人们能看到以前看不到的那部分工作了。",
  "terms": [
   [
    "estimate",
    "估价"
   ],
   [
    "connection",
    "连接处"
   ],
   [
    "apprentice",
    "学徒"
   ],
   [
    "fault",
    "故障"
   ]
  ]
 },
 {
  "title": "The Garden Beyond the Fence",
  "tag": "NATURE & OBSERVATION",
  "en": "For her school project, Asha counted the insects that visited two patches of flowers. One patch was inside the school garden, where every plant carried a label. The other grew beside a fence and had never been planted on purpose. After three afternoons, her notebook showed twice as many visitors by the fence. Her first conclusion was that insects preferred wild flowers.\n\nBefore she wrote her report, a friend asked a question she had overlooked. At what time had she visited each patch? Asha always started in the garden just after lunch. By the time she reached the fence, the shadow of the school building had moved and the flowers there were in direct sunlight.\n\nThe following week, she switched the order on alternate days. The difference did not disappear, but it became much smaller. Asha kept both sets of results. The most interesting part of her report was no longer which flowers attracted more insects. It was how a small change in her routine had changed what she thought she knew.",
  "zh": "为了完成学校的研究项目，阿莎记录了到两块花地上来的昆虫。一块在校内花园里，每株植物都有标签；另一块在篱笆旁，没有人特地播种。观察了三个下午后，她的笔记显示，篱笆旁的昆虫数量是花园里的两倍。她最初的结论是，昆虫更喜欢野花。\n\n写报告之前，一位朋友问了个她忽略的问题：她分别是在什么时间去观察的？阿莎总是午饭后先去花园。等她走到篱笆边时，教学楼的影子已经移开，那里的花正好晒着太阳。\n\n接下来的一周，她每隔一天就调换观察顺序。差异没有消失，却小了许多。她保留了两组结果。报告中最有趣的部分不再是哪种花吸引的昆虫更多，而是观察习惯的一个小变化，怎样改变了她以为自己已经知道的事。",
  "terms": [
   [
    "patch",
    "小块土地"
   ],
   [
    "overlook",
    "忽略"
   ],
   [
    "alternate",
    "交替的"
   ],
   [
    "conclusion",
    "结论"
   ]
  ]
 },
 {
  "title": "The Sound Between Two Lines",
  "tag": "LANGUAGE & THEATRE",
  "en": "During a rehearsal, Mei had to translate a short argument between two sisters. The younger sister ended the scene by saying that the kitchen window was still open. Mei translated the sentence accurately, but the director shook his head. To the audience, it sounded as if the sister were merely reporting a problem with the room.\n\nMei read the earlier scenes again. Whenever the sisters had argued as children, their mother had opened that window to let the noise of the street interrupt them. Now, years later, mentioning the window was the younger sister's way of asking for a pause without having to apologize first.\n\nMei tried adding a sentence to explain the memory. It made the meaning clearer, but it also made the sister unusually willing to discuss her feelings. In the end, she kept her original translation and asked the actor to glance at the window before speaking. This time the director nodded. The missing part had not been another word. It had been a moment of silence.",
  "zh": "排练时，梅要翻译一段姐妹争吵的戏。妹妹在这场戏的结尾说，厨房的窗户还开着。梅译得很准确，导演却摇了摇头。观众听起来，妹妹好像只是在说房间里有个问题。\n\n梅又读了一遍前面的几场戏。小时候姐妹俩每次吵架，母亲都会打开那扇窗，让街上的声音打断她们。多年以后，妹妹提起窗户，其实是想让争吵停一停，又不必先开口道歉。\n\n梅试着加一句话来解释这段回忆。意思确实清楚了，妹妹却显得异常愿意谈论自己的感情。最后，梅保留了原译，只请演员在开口之前朝窗户看一眼。这次导演点了头。缺少的不是一个词，而是片刻的沉默。",
  "terms": [
   [
    "rehearsal",
    "排练"
   ],
   [
    "merely",
    "仅仅"
   ],
   [
    "interrupt",
    "打断"
   ],
   [
    "glance",
    "瞥一眼"
   ]
  ]
 },
 {
  "title": "A Shelf for Unpopular Books",
  "tag": "CULTURE & CHOICE",
  "en": "When a library needed space for a reading room, the easiest solution seemed to be removing books that nobody borrowed. The computer could produce a list in seconds. Near the top was an old collection of local songs, which had not left the building for eleven years. By any ordinary measure, it appeared to be an excellent candidate for removal.\n\nBefore packing it away, the librarian left a slip of paper inside the cover. She asked anyone who used the book to write down the date. Within a month, the slip was almost full. A choir leader copied tunes from it on Tuesdays. A student consulted it while interviewing her grandmother. Neither of them had ever needed to take it home.\n\nThe librarian still had to clear the shelves. However, she began asking a different question about each book on the list. Instead of asking whether it had been borrowed, she asked what evidence there was that it was no longer useful. The computer could answer the first question. For the second, she needed people.",
  "zh": "图书馆要腾地方设阅览室，最简单的办法似乎是清走没人借的书。电脑几秒钟就能列出清单。排在前面的有一本当地老歌集，十一年都没离开过图书馆。按通常的衡量标准，它似乎很适合被清理掉。\n\n打包之前，管理员在封面内侧夹了一张纸条，请用过书的人写下日期。不到一个月，纸条就快写满了。合唱团领队每周二来抄曲谱；一名学生采访祖母时也来查阅。两人都从没需要把书借回家。\n\n管理员仍然得腾空一些书架。不过，面对清单上的书，她开始换一种问法：不再问“有人借过吗”，而是问“有什么证据表明它已经没用了”。电脑能回答第一个问题；要回答第二个，她得去问人。",
  "terms": [
   [
    "removal",
    "移走"
   ],
   [
    "consult",
    "查阅"
   ],
   [
    "evidence",
    "证据"
   ],
   [
    "candidate",
    "候选对象"
   ]
  ]
 },
 {
  "title": "The Price on the Chalkboard",
  "tag": "FOOD & COMMUNITY",
  "en": "On the first evening of the new community kitchen, visitors were invited to pay whatever they thought their meal was worth. The volunteers hoped this arrangement would allow everyone to eat together. Instead, a queue formed beneath the chalkboard. Some people asked what the previous customer had paid. Others counted their coins twice before reaching the counter.\n\nAt the end of the evening, the cook found a note beside the till. Its writer had enjoyed the soup but had spent most of the meal wondering whether the amount she had paid was fair. What the volunteers had intended as freedom had felt, to at least one guest, rather like a test.\n\nThe next week, the chalkboard offered three prices for the same bowl. Beside the middle price, someone had written that it covered the cost of the ingredients. Guests could point to a price without explaining their choice. The kitchen earned about the same amount as before, but the queue moved faster. This time, the cook heard people discussing the soup.",
  "zh": "社区厨房开张的第一晚，客人可以按自己认为这顿饭值多少钱来付款。志愿者希望这样每个人都能一起吃饭。结果黑板下面排起了队：有人问上一位客人付了多少，也有人还没走到柜台就数了两遍硬币。\n\n晚上收工时，厨师在收银台旁发现一张纸条。写纸条的人很喜欢汤，却几乎一顿饭都在想自己给的钱是否合理。志愿者本意是给人自由，可至少对这位客人来说，它反倒像一道考题。\n\n第二周，黑板上为同样一碗汤列了三个价格。中间那个价格旁边注明，这个数额刚好够付食材的成本。客人只要指一下价格，不必解释。厨房的收入和以前差不多，但队伍走得快了。这一回，厨师听见人们聊的是汤。",
  "terms": [
   [
    "arrangement",
    "安排"
   ],
   [
    "fair",
    "合理的"
   ],
   [
    "intend",
    "打算"
   ],
   [
    "ingredients",
    "食材"
   ]
  ]
 },
 {
  "title": "An Address That Still Exists",
  "tag": "MEMORY & PLACE",
  "en": "While sorting through a box of letters, Daniel found one addressed to a street he had never heard of. The house number was clear, and the town was the one in which he had grown up. His first thought was that the writer had made a mistake. A quick search of a modern map seemed to support his guess.\n\nAt the town archive, however, a clerk showed him a map printed before the railway station was built. The street had once connected two markets. When the railway cut across it, one half was renamed and the other became a path too narrow for cars. The address had disappeared, although much of the street itself remained.\n\nDaniel walked along the path that afternoon. At the back of a bakery, he noticed the outline of a doorway that had been filled with bricks. What had looked like the back of a building was once its front. He took a photograph, not to prove that the old map was right, but to remind himself that the new one was incomplete.",
  "zh": "丹尼尔整理一箱信时，发现一封信寄往一条他从没听说过的街道。门牌号清清楚楚，城镇也正是他长大的地方。他首先想到的是写信人弄错了。查了一下现在的地图，似乎也印证了他的猜测。\n\n可是，在镇档案馆里，一名职员给他看了一张火车站建成前印制的地图。那条街曾经连接着两个市场。铁路将它截断后，一半改了名，另一半变成了汽车无法通过的小路。地址消失了，但街道本身大体还在。\n\n那天下午，丹尼尔沿着小路走了一遍。在一家面包店后面，他看到一道用砖封住的门的轮廓。看起来像是楼房背面的地方，曾经是它的正面。他拍下照片，不是为了证明旧地图正确，而是为了提醒自己，新地图也只记录了一部分。",
  "terms": [
   [
    "archive",
    "档案馆"
   ],
   [
    "outline",
    "轮廓"
   ],
   [
    "remain",
    "留存"
   ],
   [
    "incomplete",
    "不完整的"
   ]
  ]
 }
];
function todaysIssue(){const n=new Date();return readingIssues[Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000)%readingIssues.length]}
function goPortal(screen){saveStudyPreferences();stopAuto();dailyView=false;library=screen==='index';appScreen=screen;if(d.open)close(true);const hash={landing:'#home',study:'#study',index:'#index',profile:'#profile'}[screen];if(location.hash!==hash)history.pushState(null,'',hash);resetView();if(screen==='study')resumeStudy();else{render();window.scrollTo(0,0)}}
function portalRender(){
 document.body.dataset.screen=dailyView?"daily":appScreen;
 updateDailyQuote(new Date());
 const home=appScreen==='landing',profile=appScreen==='profile';
 document.body.classList.toggle('portalView',home||profile);document.body.classList.toggle('profileView',profile);
 document.querySelectorAll('.bottomNav [data-screen]').forEach(b=>{const current=b.dataset.screen===(dailyView?'landing':appScreen);b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(home){document.body.classList.add('indexView');renderLanding();return true}if(profile){document.body.classList.add('indexView');renderProfile();return true}return false
}
function renderLanding(){renderHomeContent()}

function planEditor(){const plan=state.plan||{added:5,learned:15,remembered:10};modal('调整每日计划',`<form id="planForm">${Object.entries(metrics).map(([k,m])=>`<label for="plan-${k}">${m.label}</label><input id="plan-${k}" type="number" min="1" max="999" required value="${plan[k]}">`).join('')}<p class="subtle">目标每天沿用，完成数量在本地时间零点重新统计。</p><div class="actionbar"><button class="primary">保存计划</button></div></form>`,'TODAY / PLAN');$('#planForm').onsubmit=e=>{e.preventDefault();const next=structuredCopy(state);next.plan=Object.fromEntries(Object.keys(metrics).map(k=>[k,Math.min(999,Math.max(1,+$('#plan-'+k).value))]));if(save(next)){close();render()}}}
function dailyReading(){
 const x=todaysIssue(),forms={overlook:['overlooked'],consult:['consulted'],intend:['intended'],remain:['remained','remains']},terms=x.terms.map(([word,meaning])=>({word,meaning,forms:forms[word]||[]}));
 const translations=x.zh.split('\n\n');
 modal(x.title,`<p class="subtle">${localDay()} · 中等难度 · 原创短文 · ${x.en.split(/\s+/).length}词</p><article class="dailyReading">${x.en.split('\n\n').map((p,i)=>`<p lang="en" data-reading-paragraph>${esc(p)}</p>${translations[i]?`<p lang="zh-CN" data-reading-translation hidden>${esc(translations[i])}</p>`:''}`).join('')}</article>`,'THE DAILY WORD');
 attachReadingAudio(x.en,s=>readingTermMarkup(s,terms));wireReadingTerms(terms,dailyReading);
}
function renderProfile(){
 $('#study').innerHTML=`<div class="profileIntro"><div class="profileSeal">${icon('book')}<i></i></div><div><div class="eyebrow">MY WORDNEST</div><h1>我的词间<span>.</span></h1><p>每个新词，都是自己的积累。</p></div><svg class="profileDrawing" viewBox="0 0 240 110" fill="none" aria-hidden="true"><ellipse cx="127" cy="97" rx="99" ry="6" fill="#eee9d9"/><g stroke="#a4af8d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M37 84q30-12 59 0 29-12 60 0v9q-30-10-60 0-30-10-59 0z" fill="#f2e8c9"/><path d="M96 84V46q-29-13-59-3v41m59-38q30-13 60-3v41" fill="#fcf8e9"/><path d="m48 55 34 3m-34 7 28 3m30-10 37-3m-37 13 29-3"/><path d="M186 86V43m0 22q-24-1-20-19 18 2 20 19m0-7q24-2 23-19-20 1-23 19m-14 28h28l-4 11h-20z" fill="#dfe7cf"/><path d="m178 26 3-7 3 7 7 3-7 3-3 7-3-7-7-3z" stroke="#d7b86c"/><path d="M57 25h8m-4-4v8" stroke="#d7b86c"/></g></svg></div><section class="profileMenu"><div class="sectionHeading"><div class="eyebrow">MY COLLECTION & SETTINGS</div></div><button data-act="masteredBook">${icon('check')}<span>我的熟词本<small>熟记III次起 · ${all().filter(isMastered).length}个词条</small></span>${icon('right')}</button><button data-act="dataManagement">${icon('archive')}<span>数据管理<small>导出备份 · 导入 · 清除数据</small></span>${icon('right')}</button><button data-act="totals">${icon('chart')}<span>全部统计<small>收录词汇 · 熟记记录 · 词性分布</small></span>${icon('right')}</button><button data-act="preferences">${icon('sliders')}<span>设置<small>词本 · 显示 · 发音</small></span>${icon('right')}</button><button data-act="welcome">${icon('book')}<span>再次遇见词间<small>查看开始介绍</small></span>${icon('right')}</button><button data-act="localHelp">${icon('info')}<span>关于数据保存<small>本地保存 · 文件迁移 · 无需账号</small></span>${icon('right')}</button></section>`;
}
function portalAction(a){switch(a){case 'landing':goPortal('landing');break;case 'profile':goPortal('profile');break;case 'globalAdd':goPortal('study');editor();break;case 'dailyRead':dailyReading();break;case 'reviewAnalysis':reviewAnalysis();break;case 'masteredBook':masteredBook();break;case 'collectionPicker':collectionPicker();break;case 'planEdit':planEditor();break;case 'totals':totals();break;case 'bookExport':bookExport();break;case 'dataManagement':dataManagement();break;case 'organizeCollections':organizeCollections();break;case 'newShelf':createShelf();break;default:return localAction(a)}return true}
