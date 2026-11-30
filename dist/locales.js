'use strict';

const languageNames = new Set(['zh','en']);
let language = 'zh';
try {
  const preference = new URL(location.href).searchParams.get('lang') || localStorage.getItem('age-atlas.language');
  if (languageNames.has(preference)) language = preference;
} catch { /* Default to the gallery's original language if storage is restricted. */ }

const englishLabels = {
  '起点索引':'Origin Index','年龄长廊':'Gallery','人物索引':'People','我的收藏':'Saved',
  '阅读档案':'Read story','上一个有记录的年龄':'Previous recorded age','下一个有记录的年龄':'Next recorded age',
  '起点索引，回到35岁':'Origin Index, return to age 35','主要导航':'Main navigation','纵向年龄刻度':'Vertical age scale',
  '选择年龄':'Choose an age','跳转年龄':'Jump to an age','阅读当前人物':'Read this story','关闭窗口':'Close',
  '上下滚动，探索年龄':'Scroll to explore the ages','上下滑动，探索年龄':'Swipe to explore the ages',
  '查看当前肖像来源':'View portrait credit','肖像来源':'Image credit','查看全部':'View all','岁':'years',
  '转折前':'Before','音乐':'Music','体育':'Sports','时尚':'Fashion','电影':'Film','设计':'Design','影视':'Film and television','创业':'Entrepreneurship','转折之前':'Before the breakthrough','最早的反响':'The first response','科学':'Science','科技':'Technology','文学':'Literature','娱乐':'Entertainment','潮流':'Fashion','艺术':'Arts','社会':'Society','经济':'Economics',
  '收藏':'Save','取消收藏':'Unsave','已加入收藏':'Added to saved stories','已移出收藏':'Removed from saved stories',
  '已更新本次浏览的收藏':'Saved for this visit','从收藏中移除':'Remove from saved','收藏这则档案':'Save story',
  '返回人物列表':'Back to people','官方授奖理由':'Prize citation','出生':'Born','事件':'Milestone','资料出处':'Sources','肖像':'Portrait',
  '全部领域':'All fields','全部里程碑':'All milestones','作品与事业':'Debuts and ventures','首次获奖':'First awards',
  '按领域筛选':'Filter by field','按里程碑筛选':'Filter by milestone','搜索姓名、作品、事件或年龄':'Search a name, work, milestone, or age',
  '收录与年龄计算说明':'About the archive','上一页':'Previous','下一页':'Next','收藏一则档案后，就能在这里重新找到它。':'Stories you save will appear here.',
  '没有符合条件的档案。可以更换关键词或筛选条件。':'No matching stories. Try another search or filter.',
  '每一格都是有档案可读的年纪。选中一个年龄，进入那一年的长廊。':'Choose an age to visit the people who reached a milestone that year.',
  '收录说明':'About the archive','年龄与事件':'Dates and ages','人物肖像':'Portraits and permissions','沿刻度行走':'Exploring the gallery',
  '本岁代表':'Featured at this age','选择依据':'How the first portrait is chosen','查看原图':'View original',
  '长廊对图片进行了尺寸调整、取景裁切与色调处理。署名及许可沿用原档案。':'The gallery resizes, crops, and grades this image. The original credit and license apply.',
  '上下滚动或滑动即可切换年龄，也可以用方向键逐个查看。点击同龄人物可更换肖像，点击年龄数字旁的下拉键可跳转。收藏保存在当前浏览器。':'Scroll, swipe, or use the arrow keys to explore. Select a person in the lower strip to change portraits, or use the age menu to jump. Saved stories stay in this browser.',
  '来源':'Source','资料':'Reference'
};
function tr(text) { return language === 'en' ? (englishLabels[text] ?? text) : text; }
function localized(zh,en) { return language === 'en' ? en : zh; }
function personName(person) { return language === 'en' ? person.en : person.name; }
function inEnglish(person) { return {title:person.titleEn,story:person.storyEn,before:person.beforeEn,breakthroughEvidence:person.evidenceEn,sourceLabels:person.sources.map(s=>s.labelEn)}; }
function entryText(person) { return language === 'en' ? (inEnglish(person) || person) : person; }
function ageText(age) { return localized(age+' 岁','Age '+age); }
function recordAge(person) {
  if (person.ageMax > person.age) return person.age+'–'+person.ageMax;
  return person.confidence==='approximate' ? localized('约 ','≈')+person.age : String(person.age);
}
function cohortText(age) { return localized('同在 '+age+' 岁','At age '+age); }
function peopleCount(n) { return localized(n+' 位人物',n+(n===1?' person':' people')); }
function dateText(value) {
  if(language!=='en') return value;
  const range=String(value).match(/^(\d{4})[–—-](\d{4})年$/);
  if(range)return range[1]+'–'+range[2];
  const half=String(value).match(/^(\d{4})年([上下])半年$/);
  if(half)return (half[2]==='上'?'First half of ':'Second half of ')+half[1];
  const season=String(value).match(/^(\d{4})年([春夏秋冬])$/);
  if(season)return ({春:'Spring',夏:'Summer',秋:'Autumn',冬:'Winter'})[season[2]]+' '+season[1];
  const match=String(value).match(/^(\d{4})年(?:(\d{1,2})月)?(?:(\d{1,2})日)?$/);
  if(!match) return value;
  const [,year,month,day]=match;
  if(!month) return year;
  return new Intl.DateTimeFormat('en',{year:'numeric',month:'long',...(day?{day:'numeric'}:{}),timeZone:'UTC'}).format(new Date(Date.UTC(+year,+month-1,+(day||1))));
}
function applyLanguage(){
  document.documentElement.lang=language==='en'?'en':'zh-CN';
  document.title=localized('起点索引 · 年龄长廊','Origin Index · The Age Gallery');
  document.querySelectorAll('[data-text]').forEach(el=>el.textContent=tr(el.dataset.text));
  document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',tr(el.dataset.label)));
  document.querySelectorAll('[data-action="language"]').forEach(button=>{
    button.setAttribute('aria-label',localized('Switch to English','切换为中文'));
    button.title=localized('Switch to English','切换为中文');
    button.querySelector('span').textContent=localized('EN','中文');
  });
}
