'use strict';
// Presentation only: all notebook data and actions remain in their original modules.

function renderHomeContent(){
 const issue=todaysIssue(),now=new Date(),studyLabel=studiedToday()?'继续学习':'开始学习';
 $('#study').innerHTML=`
  <div class="softGreeting">
   <div><p class="softKicker">A LITTLE EVERY DAY</p><h1>A fresh page<span>.</span></h1><p class="softGreetingNote">今天，也为自己积累一点。</p></div>
   <div class="softDate"><small>${now.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}</small><b>${now.getDate()}</b><span>${now.toLocaleDateString('zh-CN',{weekday:'short'})}</span></div>
  </div>
  <nav class="homeBookmarks" aria-label="首页内容导航"><a href="#daily-reading" data-act="homeAnchor" data-home-anchor="daily-reading">${icon('book')}<span>每日阅读</span>${icon('right')}</a><a href="#daily-review" data-act="homeAnchor" data-home-anchor="daily-review">${icon('review')}<span>每日复习</span>${icon('right')}</a><a href="#daily-analysis" data-act="homeAnchor" data-home-anchor="daily-analysis">${icon('chart')}<span>每日分析</span>${icon('right')}</a><button class="bookmarkStudy" data-act="home" aria-label="${studyLabel}">${icon('pen')}<span>${studyLabel}</span></button></nav>
  <section class="softReading" id="daily-reading" aria-labelledby="softReadingTitle">
   <div class="sectionHeading"><h2 id="softReadingTitle">每日阅读</h2><span class="softSectionNote">给英语一点日常</span></div>
   <article class="newspaper"><div class="paperMast"><span>THE DAILY WORD</span><small>${localDay().replaceAll('-','.')}</small></div><div class="paperBody"><h3>${esc(issue.title)}</h3><p lang="en">${esc(issue.en.split('. ')[0])}.</p><div class="paperBottom"><span>中等难度 · ${issue.en.split(/\s+/).length}词</span><button class="soft" data-act="dailyRead">开始阅读 ${icon('right')}</button></div></div></article>
  </section>
  <div id="daily-review">${reviewHomeCard()}</div>
  <section class="analysisSection softAnalysis" id="daily-analysis" aria-labelledby="softAnalysisTitle"><div class="sectionHeading"><h2 id="softAnalysisTitle">每日分析</h2><span class="softSectionNote">看得见的小进步</span></div><div id="homeDailyMetrics">${dailyMarkup(false)}</div></section>
  `;
}
