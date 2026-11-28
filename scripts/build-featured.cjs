/* Rebuild the published selection after changing the reviewed biographies. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../dist');
global.window={};
for(const name of ['editorial','science','screen','world']) require(path.join(root,'breakthrough-'+name));
const people=Object.values(window).flat();
const coverage=require('./reviewed-coverage.json');
const selections={
  'Yves Saint Laurent':['这次竞赛把他从奥兰带到巴黎时装界。他后来执掌迪奥，又创办了影响几代设计师的同名时装屋。','This competition brought him from Oran to the Paris fashion world. He went on to lead Dior and establish the house that bears his name.','https://www.museeyslmarrakech.com/en/yves-saint-laurent/'],
  'Jane Austen':['她后来写下《傲慢与偏见》《爱玛》等小说。35 岁出版的这一本，让今天仍有人阅读的六部长篇第一次有了读者。','Her six completed novels include Pride and Prejudice and Emma. This publication at 35 brought the first of them to readers.'],
  'Martin Luther King Jr.':['蒙哥马利的抵制行动使非暴力集体抗争获得全国关注，也成为随后美国民权运动的重要先例。','The Montgomery boycott brought national attention to nonviolent mass protest and set a precedent for later civil rights campaigns.'],
  'Steve Jobs':['商店的订单让早期个人电脑从爱好者的制作走向零售。乔布斯此后参与创办并领导苹果。','The retail order helped take an early personal computer beyond a hobbyists’ club. Jobs went on to lead Apple.'],
  'Tim Berners-Lee':['他把万维网的实现开放给外界使用。今天人们通过链接在网页间浏览，沿用的就是这项发明的基本思路。','He made his implementation of the World Wide Web available to others. Following hyperlinks between documents remains central to the Web.'],
  'Haruki Murakami':['这次投稿开启了他的小说生涯，后来的作品已有五十多种语言译本。','This first manuscript opened a literary career that brought his fiction to readers in more than fifty languages.', 'https://www.penguinrandomhouse.com/authors/21587/haruki-murakami/'],
  'Harper Lee':['这部处女作持续参与有关种族与司法的讨论，也让不同世代的学生读到了同一个故事。','This debut reached successive generations of students and readers discussing race and justice.','https://www.arts.gov/honors/medals/harper-lee'],
  'Yuri Gagarin':['加加林是第一位飞入太空的人。他的这次飞行也成为此后不同国家载人航天的历史起点。','Gagarin was the first human in space. His flight opened the era of crewed spaceflight.'],
  'Bill Gates':['早期个人电脑对软件的需求为微软打开了市场。这次交易处在商业个人电脑软件行业形成的起点。','The early personal computer created a market for software. This deal came at the beginning of the commercial PC software industry.']
};
const forceByAge={17:'Yves Saint Laurent',19:'Bill Gates',21:'Steve Jobs',26:'Martin Luther King Jr.',27:'Yuri Gagarin',30:'Haruki Murakami',35:'Jane Austen',36:'Tim Berners-Lee'};
const groups=new Map();
const ids=new Set(), qids=new Set(), names=new Set();
for(const p of people){
 if(ids.has(p.id) || (p.qid && qids.has(p.qid)) || names.has(p.en.toLowerCase())) continue;
 ids.add(p.id);qids.add(p.qid);names.add(p.en.toLowerCase());
 for(const key of ['id','name','en','age','year','birth','date','before','beforeEn','title','titleEn','story','storyEn','breakthroughEvidence','evidenceEn']) if(!p[key])throw Error(p.id+' missing '+key);
 if(!p.sources?.length || p.sources.some(s=>!s.label||!s.labelEn||!/^https?:\/\//.test(s.url)))throw Error(p.id+' sources');
 if(!Number.isInteger(p.age) || (p.ageMax && p.ageMax!==p.age && p.ageMax!==p.age+1))throw Error(p.id+' invalid age');
 for(let age=p.age;age<=(p.ageMax||p.age);age++){
  if(!groups.has(age))groups.set(age,[]);
  groups.get(age).push(p);
 }
}
const featured={};
for(const [age,group] of groups){
 const count=p=>coverage[p.id]?.reach || 0;
 const exact=p=>!p.ageMax||p.ageMax===p.age;
 const sorted=group.slice().sort((a,b)=>Number(exact(b))-Number(exact(a)) || count(b)-count(a) || a.en.localeCompare(b.en));
 const p=group.find(person=>person.en===forceByAge[age])||sorted[0];
 const rank=coverage[p.id];
 const generic=group.length===1
 ? ['目前这一岁只有这则有早期经历和转折依据的档案。','This is currently the only documented breakthrough at this age.']
 : [p.name+'的转折得到传记资料支持。'+(rank?.reach?'其维基数据条目连接 '+rank.reach+' 个维基媒体站点，可作为跨地区知名度的一项参考。':''),p.en+'’s early breakthrough is documented in the sources.'+(rank?.reach?' Their Wikidata entry links to '+rank.reach+' Wikimedia sites, one indication of cross-regional recognition.':'')];
 const reason=selections[p.en]||generic;
 featured[age]={id:p.id,reasonZh:reason[0],reasonEn:reason[1],sourceUrl:reason[2]||(!selections[p.en] && group.length>1 && rank?.qid?'https://www.wikidata.org/wiki/'+rank.qid:p.sources[0].url)};
}
require(path.join(root,'audit-ledger.js'));
const revisedOriginal=window.auditLedger.filter(old=>people.some(p=>p.id===old.id || (old.qid && p.qid===old.qid) || p.en.toLowerCase()===old.en.toLowerCase())).length;
const priorRecognition=window.auditLedger.filter(row=>row.earlier).length;
const auditSummary={original:window.auditLedger.length,revisedOriginal,priorRecognition,awaiting:window.auditLedger.length-revisedOriginal};
fs.writeFileSync(path.join(root,'featured.js'),'window.featuredByAge='+JSON.stringify(featured,null,1)+';\nwindow.auditSummary='+JSON.stringify(auditSummary)+';\n');
console.log(revisedOriginal+' earlier subjects have a revised entry; '+auditSummary.awaiting+' original entries withheld');
console.log(ids.size+' reviewed people, '+groups.size+' ticks; at 35: '+groups.get(35).length);
