/* Rebuild the published selection after changing the reviewed biographies. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../dist');
global.window={};
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const match of html.matchAll(/<script defer src="(breakthrough-[a-z-]+\.js)"><\/script>/g)) require(path.join(root,match[1]));
require(path.join(root,'collection.js'));
const people=window.reviewedPeople();
const retained=new Set(people);
const duplicates=Object.values(window).filter(Array.isArray).flat().filter(person=>!retained.has(person));
if(duplicates.length) throw Error('Duplicate biographies: '+duplicates.map(person=>person.en+' ('+person.id+')').join(', '));
const coverage=require('./reviewed-coverage.json');
const withheld=new Map(require('./withdrawn-milestones.json').map(row=>[row.en,row]));
const selections={
  'Michael Jackson':['他从这次家乡的受邀演出起步，后来和哥哥们接连登上流行榜首，个人录音和舞台表演也影响了世界各地的音乐人。','From a local booking with his brothers he went on to top the charts with the Jackson 5. His solo recordings and stage performances influenced musicians worldwide.'],
  'Charles Darwin':['他在爱丁堡自然史学会报告海洋动物的观察，后来把毕生的研究发展为自然选择学说。','The society gave him an audience for his observations of marine life. The work that followed led to his theory of evolution by natural selection.','https://www.darwinproject.ac.uk/charles-darwin'],
  'Albert Einstein':['他在专利局任职时发表的光量子与相对论论文，改变了物理学描述光、空间和时间的方式。','His papers on light quanta and relativity, written while he worked at the patent office, changed how physicists describe light, space and time.'],
  'Yves Saint Laurent':['这次竞赛把他从奥兰带到巴黎时装界。他后来执掌迪奥，又创办了影响几代设计师的同名时装屋。','This competition brought him from Oran to the Paris fashion world. He went on to lead Dior and establish the house that bears his name.','https://www.museeyslmarrakech.com/en/yves-saint-laurent/'],
  'Martin Luther King Jr.':['蒙哥马利的抵制行动使非暴力集体抗争获得全国关注，也成为随后美国民权运动的重要先例。','The Montgomery boycott brought national attention to nonviolent mass protest and set a precedent for later civil rights campaigns.'],
  'Steve Jobs':['乔布斯在这批电子产品上第一次和沃兹尼亚克合作做生意。他后来和沃兹尼亚克把个人电脑带进零售商店。','These early sales started a business partnership between Jobs and Wozniak. He and Wozniak later brought their personal computer to retail stores.'],
  'Tim Berners-Lee':['他把万维网的实现开放给外界使用。今天人们通过链接在网页间浏览，沿用的就是这项发明的基本思路。','He made his implementation of the World Wide Web available to others. Following hyperlinks between documents remains central to the Web.'],
  'Haruki Murakami':['他在爵士咖啡馆打烊后写下首部长篇，后来的作品已有五十多种语言译本。','He wrote his first novel after the jazz café closed each night. His fiction eventually reached readers in more than fifty languages.', 'https://www.penguinrandomhouse.com/authors/21587/haruki-murakami/'],
  'Edgar Rice Burroughs':['这封信开启了他与《全故事》编辑的合作。同一本杂志后来发表了他的《人猿泰山》，故事又进入电影、漫画与世界各地读者的童年。','The letter began his working relationship with All-Story. The magazine later published his Tarzan of the Apes, whose characters reached readers and audiences through books, films and comics.','https://www.edgarriceburroughs.com/erb-biography/'],
  'Harper Lee':['她从校刊写作起步，后来以《杀死一只知更鸟》让几代读者讨论种族与司法。','Her student writing preceded To Kill a Mockingbird, which reached successive generations of readers discussing race and justice.','https://www.arts.gov/honors/medals/harper-lee'],
  'Yuri Gagarin':['加加林是第一位飞入太空的人。他的这次飞行也成为此后不同国家载人航天的历史起点。','Gagarin was the first human in space. His flight opened the era of crewed spaceflight.'],
  'Jane Goodall':['从利基带她去野外开始，古道尔的长期观察改变了人们对黑猩猩使用工具、家庭关系和社会行为的认识。','The field opportunity Leakey gave her led to decades of observations that changed how scientists understand chimpanzee tool use, family relationships and social behaviour.','https://janegoodall.org/remembering-jane/'],
  'Bill Gates':['他和艾伦从替本地公司测试系统开始合作，后来创办微软，为全球个人电脑提供软件。','Gates and Allen tested systems for a local company before founding Microsoft and supplying software for personal computers worldwide.']
};
const forceByAge={7:'Michael Jackson',17:'Charles Darwin',13:'Bill Gates',15:'Martin Luther King Jr.',21:'Albert Einstein',23:'Jane Goodall',30:'Haruki Murakami',35:'Edgar Rice Burroughs'};
const groups=new Map();

// A contemporary source may give an exact age even when it only gives an event year.
// Reject ages outside the entire calendar window supported by the two dates.
function verifyCalendarAge(person) {
 const birth=person.birth.match(/^(\d{4})年(\d+)月(\d+)日$/);
 const event=person.date.match(/^(\d{4})年(?:(\d+)月)?(?:(\d+)日)?$/);
 if(!birth || !event) return;
 const [,birthYear,birthMonth,birthDay]=birth.map(Number);
 const [,year,month,day]=event.map(Number);
 const firstMonth=month || 1, lastMonth=month || 12;
 const lastDay=day || new Date(Date.UTC(year,lastMonth,0)).getUTCDate();
 const ageOn=(m,d)=>year-birthYear-Number(m<birthMonth || (m===birthMonth && d<birthDay));
 if(person.age<ageOn(firstMonth,day || 1) || (person.ageMax || person.age)>ageOn(lastMonth,lastDay)){
  throw Error(person.en+' has an age incompatible with the documented dates');
 }
}

for(const p of people){
 const previous=withheld.get(p.en);
 if(previous && parseInt(p.year,10)>=previous.obsoleteYear) throw Error(p.en+' has documented work before this proposed milestone: '+previous.url);
 for(const key of ['id','name','en','age','year','birth','date','before','beforeEn','title','titleEn','story','storyEn','breakthroughEvidence','evidenceEn']) if(!p[key])throw Error(p.id+' missing '+key);
 if(!p.sources?.length || p.sources.some(s=>!s.label||!s.labelEn||!/^https?:\/\//.test(s.url)))throw Error(p.id+' sources');
 if(!Number.isInteger(p.age) || (p.ageMax != null && (!Number.isInteger(p.ageMax) || p.ageMax<p.age || p.ageMax>p.age+2)))throw Error(p.id+' invalid age');
 verifyCalendarAge(p);
 for(const key of ['date','birth']){
  const recorded=p[key].match(/\d{4}/)?.[0];
  const translated=p[key+'En']?.match(/\d{4}/)?.[0];
  if(recorded && translated && recorded!==translated) throw Error(p.en+' has inconsistent Chinese and English '+key+' years');
 }
 for(let age=p.age;age<=(p.ageMax||p.age);age++){
  if(!groups.has(age))groups.set(age,[]);
  groups.get(age).push(p);
 }
}
const featured={};
for(const [age,group] of groups){
 const count=p=>coverage[p.id]?.reach || 0;
 const exact=p=>p.confidence!=='approximate' && !(p.ageMax>p.age);
 const sorted=group.slice().sort((a,b)=>Number(exact(b))-Number(exact(a)) || count(b)-count(a) || a.en.localeCompare(b.en));
 const p=group.find(person=>person.en===forceByAge[age])||sorted[0];
 const rank=coverage[p.id];
 const generic=group.length===1
 ? ['目前这一岁只有这则有早期经历和转折依据的档案。','This is currently the only documented breakthrough at this age.']
 : [p.name+'的转折得到传记资料支持。'+(rank?.reach?'其维基数据条目连接 '+rank.reach+' 个维基媒体站点，可作为跨地区知名度的一项参考。':''),p.en+'’s early breakthrough is documented in the sources.'+(rank?.reach?' Their Wikidata entry links to '+rank.reach+' Wikimedia sites, one indication of cross-regional recognition.':'')];
 const reason=selections[p.en]||generic;
 featured[age]={id:p.id,companions:[p,...sorted.filter(other=>other!==p)].slice(0,4).map(person=>person.id),reasonZh:reason[0],reasonEn:reason[1],sourceUrl:reason[2]||(!selections[p.en] && group.length>1 && rank?.qid?'https://www.wikidata.org/wiki/'+rank.qid:p.sources[0].url)};
}
require(path.join(root,'audit-ledger.js'));
let revisedOriginal=0;
for(const old of window.auditLedger){
 const revised=people.find(p=>p.id===old.id || (old.qid && p.qid===old.qid) || p.en.toLowerCase()===old.en.toLowerCase());
 if(!revised)continue;
 if(old.earlier && old.earlier.year<parseInt(revised.year,10)){
  throw Error(revised.en+' already has sourced recognition in '+old.earlier.year+' before the proposed '+revised.year+' breakthrough: '+old.earlier.url);
 }
 revisedOriginal++;
}
const priorRecognition=window.auditLedger.filter(row=>row.earlier).length;
const auditSummary={original:window.auditLedger.length,revisedOriginal,priorRecognition,awaiting:window.auditLedger.length-revisedOriginal};
fs.writeFileSync(path.join(root,'featured.js'),'window.featuredByAge='+JSON.stringify(featured,null,1)+';\nwindow.auditSummary='+JSON.stringify(auditSummary)+';\n');
console.log(revisedOriginal+' earlier subjects have a revised entry; '+auditSummary.awaiting+' original entries withheld');
console.log(people.length+' reviewed people, '+groups.size+' ticks; at 35: '+groups.get(35).length);
