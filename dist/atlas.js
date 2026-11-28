'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const paths = {
  bookmark:'<path class="bookmark-shape" d="M6 3.5h12v17l-6-4-6 4z"/>',
  book:'<path d="M12 5c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v14"/>',
  chevronDown:'<path d="m6 9 6 6 6-6"/>',chevronUp:'<path d="m6 15 6-6 6 6"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="8.5" r="1"/>',
  mouse:'<rect x="6" y="2.5" width="12" height="19" rx="6"/><path d="M12 6v4"/>',
  back:'<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'
};
function icon(name,size=17){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';}
$$('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function sourceLink(label,url){return '<a class="credit-link" href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(label)+'</a>';}
function normalized(value){return (value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');}
function uniquePeople(groups){
  const seen=new Set(), people=[];
  for(const person of groups.flat()){
    const keys=[person.wikidata||person.qid,'name:'+normalized(person.en)+'@'+person.birth,'name:'+normalized(person.name)+'@'+person.birth].filter(Boolean);
    if(keys.some(key=>seen.has(key))) continue;
    keys.forEach(key=>seen.add(key));people.push(person);
  }
  return people;
}
const people=uniquePeople([window.archiveRecords,window.debutRecords||[],window.nobelRecords||[],window.cultureRecords||[]]);
const byId=new Map(people.map(person=>[person.id,person]));
const groups=new Map();
for(const person of people){
  if(!groups.has(person.age)) groups.set(person.age,[]);
  groups.get(person.age).push(person);
}
const ages=[...groups.keys()].sort((a,b)=>a-b);
const fields=[...new Set(people.map(p=>p.field))];
const badImages=new Set();
const chosen=new Map([[35,'armstrong']]);
const debutIds=new Set([...(window.archiveRecords||[]),...(window.debutRecords||[])].map(p=>p.id));
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function portrait(person){
  if(!person) return null;
  const local=window.portraits?.[person.en];
  if(local) return {file:local.file,src:local.file,source:local.url,credit:local.credit,license:local.license,licenseUrl:local.licenseUrl};
  const other=window.portraitMap?.[person.id]||window.portraitMap?.[person.qid]||window.portraitMap?.[person.en];
  if(!other || !(other.file||other.url)) return null;
  return {...other,src:other.file||other.url};
}
function preferred(age){
  const members=groups.get(age);
  const pinned=byId.get(chosen.get(age));
  if(pinned && !badImages.has(pinned.id)) return pinned;
  return members.find(p=>portrait(p)?.file && !badImages.has(p.id)) || members.find(p=>portrait(p) && !badImages.has(p.id)) || members[0];
}
function fullImage(person,asset){return person.id==='armstrong'?'portraits/neil-armstrong-hero.jpg':asset?.src;}
let savedValues=[];
try{savedValues=JSON.parse(localStorage.getItem('age-atlas.saved')||'[]');}catch{}
const saved=new Set((Array.isArray(savedValues)?savedValues:[]).filter(id=>byId.has(id)));
const requestedAge=Number(new URL(location.href).searchParams.get('age'));
let currentIndex=ages.indexOf(ages.includes(requestedAge)?requestedAge:35);
let currentPerson=preferred(ages[currentIndex]);
let currentPhoto=null;
let step=1,frame=0,sceneToken=0,noticeTimer,listState=null,openRecord=null,focusBeforeDialog=null;
let renderedTickCenter=null;
let displayedScene=0;
const numberFormat=new Intl.NumberFormat('zh-CN');
$('#index-size').textContent=numberFormat.format(people.length);
function flash(message){
  clearTimeout(noticeTimer);$('#notice').textContent=message;
  noticeTimer=setTimeout(()=>$('#notice').textContent='',1900);
}
function syncSaved(){
  const count=$('#saved-count');count.textContent=saved.size;count.hidden=!saved.size;
  const control=$('[data-action="save-feature"]');
  control.setAttribute('aria-pressed',String(saved.has(currentPerson.id)));
  control.setAttribute('aria-label',(saved.has(currentPerson.id)?'取消收藏':'收藏')+currentPerson.name);
}
function toggleSave(person){
  if(saved.has(person.id)) saved.delete(person.id);else saved.add(person.id);
  let stored=true;try{localStorage.setItem('age-atlas.saved',JSON.stringify([...saved]));}catch{stored=false;}
  syncSaved();
  flash(stored?(saved.has(person.id)?'已加入收藏':'已移出收藏'):'已更新本次浏览的收藏');
  if($('#drawer').open && openRecord) updateDetailSave(person);
  else if($('#drawer').open && listState) renderRows();
}
function heroSentence(person){
  // Artwork and publication titles carry their own punctuation.
  let text=person.title;
  if(person.summary && person.id.startsWith('nobel-') && !text.startsWith('凭')){
    const reason=person.summary.replace(/^获奖理由译文为[「“]|[」”]。?$/g,'').replace(/[。.]$/,'');
    if(reason && reason.length<=48 && reason!==person.story)text+='。'+reason;
  }
  return /[。！？]$/.test(text)?text:text+'。';
}
function updateFeature(person){
  $('#feature-age').textContent=person.age;
  $('#feature-name').textContent=person.name;
  $('#feature-name').classList.toggle('long-name',person.name.length>12);
  $('#feature-en').textContent=person.en;
  $('#feature-en').hidden=person.en===person.name;
  $('#feature-field').textContent=person.field;
  $('#feature-year').textContent=person.year+' 年';
  $('#feature-achievement').textContent=heroSentence(person);
  $('#live').textContent=person.age+' 岁，'+person.name+'，'+person.title;
  syncSaved();
}
function miniPhoto(person,className){
  const asset=portrait(person);
  if(asset && !badImages.has(person.id)) return '<img class="'+className+'" alt="" src="'+escapeHtml(asset.src)+'" loading="lazy" decoding="async">';
  return '<span aria-hidden="true" class="'+className+' row-initial">'+person.age+'</span>';
}
function syncRuler(){
  const age=ages[currentIndex];
  $('#ruler-current').textContent=age;
  $('#age-seek').setAttribute('aria-valuenow',age);
  $('#age-seek').setAttribute('aria-valuetext',age+' 岁，共 '+groups.get(age).length+' 位人物');
  $('[data-action="prev"]').disabled=currentIndex===0;
  $('[data-action="next"]').disabled=currentIndex===ages.length-1;
}
function updateShelf(){
  const age=ages[currentIndex],members=groups.get(age);
  const available=members.filter(p=>portrait(p) && !badImages.has(p.id));
  let picks=available.slice(0,4);
  if(!picks.some(p=>p.id===currentPerson.id)) picks=[currentPerson,...picks].slice(0,4);
  $('#cohort-heading').textContent='同在 '+age+' 岁';
  $('#cohort-count').textContent=numberFormat.format(members.length)+' 位';
  $('#companions').innerHTML=picks.map(p=>'<button class="mini-person" data-person="'+p.id+'" aria-label="查看'+escapeHtml(p.name)+'的这一年" aria-pressed="'+(p.id===currentPerson.id)+'">'+miniPhoto(p,'mini-image')+'<span><strong>'+escapeHtml(p.name)+'</strong><small>'+escapeHtml(p.field)+' · '+p.year+'</small></span></button>').join('');
}
async function loadImage(url){
  const image=new Image();image.decoding='async';image.alt='';
  image.src=url;await image.decode();return image;
}
async function showScene(person,immediate=false){
  const token=++sceneToken,asset=portrait(person);
  syncRuler();
  let image=null;
  if(asset && !badImages.has(person.id)){
    try{image=await Promise.race([loadImage(fullImage(person,asset)),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Image timeout')),asset.file?6000:3200))]);}
    catch{badImages.add(person.id);}
  }
  if(token!==sceneToken) return;
  if(!image){
    const alternative=groups.get(person.age).find(p=>p.id!==person.id && portrait(p) && !badImages.has(p.id));
    // Keep names, stories, and portraits together if a remote image is unavailable.
    if(alternative){chosen.set(person.age,alternative.id);return showScene(alternative,immediate);}
  }
  if(!immediate && !reducedMotion.matches){
    $('#feature').classList.add('leaving');
    await new Promise(resolve=>setTimeout(resolve,150));
    if(token!==sceneToken) return;
  }
  currentPerson=person;
  updateShelf();
  const exposures=$$('.exposure');
  const next=immediate?displayedScene:1-displayedScene;
  const layer=exposures[next];
  layer.replaceChildren();
  const needsMount=image && (innerWidth<=600?innerWidth:innerWidth*.75)/image.naturalWidth>1.32;
  layer.classList.toggle('archive-print',Boolean(needsMount));
  if(image){
    layer.style.setProperty('--source-width',image.naturalWidth+'px');
    layer.style.setProperty('--portrait-ground','url("'+encodeURI(image.src).replaceAll('"','%22')+'")');
    layer.append(image);
  }
  else{
    const type=document.createElement('div');type.className='type-ground';
    type.textContent=groups.get(person.age).slice(0,20).map(p=>p.en).join('  ·  ');layer.append(type);
  }
  layer.style.setProperty('--focus',person.id==='armstrong'?'50% 24%':(asset?.position||'50% 28%'));
  layer.style.setProperty('--mobile-focus',person.id==='armstrong'?'58% 0%':(asset?.position||'50% 16%'));
  layer.classList.add('active');
  exposures[1-next].classList.remove('active');
  displayedScene=next;
  currentPhoto=image?asset:null;
  $('[data-action="credit"]').hidden=!currentPhoto;
  updateFeature(person);
  $('#feature').classList.remove('leaving');
}
function ageAtPosition(position){
  const low=Math.floor(position),high=Math.min(ages.length-1,low+1);
  return ages[low]+(ages[high]-ages[low])*(position-low);
}
function drawRuler(age){
  const center=Math.floor(age);
  const pitch=innerWidth<=600?30:42;
  if(center!==renderedTickCenter){
    let marks='';
    for(let n=center-13;n<=center+13;n++){
      if(n<ages[0] || n>ages.at(-1)) continue;
      for(let sub=0;sub<4;sub++){
        const value=n+sub/4;
        if(value>ages.at(-1)) break;
        const major=sub===0;
        marks+='<span class="ruler-mark '+(major?'major':sub===2?'half':'')+'" style="top:calc(50% + '+((value-center)*pitch)+'px)">'+(major?'<small data-tick="'+n+'">'+n+'</small>':'')+'</span>';
      }
    }
    $('#ruler-ticks').innerHTML=marks;renderedTickCenter=center;
  }
  $('#ruler-ticks').style.transform='translateY('+((center-age)*pitch)+'px)';
  const halfWindow=$('.ruler-window').clientHeight/2;
  $$('#ruler-ticks small').forEach(label=>{
    const offset=Math.abs(Number(label.dataset.tick)-age)*pitch;
    label.style.visibility=offset<pitch*.58 || offset>halfWindow-12 ? 'hidden':'visible';
  });
}
function updateScroll(){
  frame=0;
  const pos=Math.min(ages.length-1,Math.max(0,window.scrollY/step));
  drawRuler(ageAtPosition(pos));
  const next=Math.round(pos);
  if(next!==currentIndex){currentIndex=next;showScene(preferred(ages[next]));}
}
function onScroll(){if(!frame)frame=requestAnimationFrame(updateScroll);}
function measureTrack(){
  step=Math.max(235,Math.round(innerHeight*.52));
  $('#timeline').style.height=((ages.length-1)*step+innerHeight)+'px';
  renderedTickCenter=null;
  window.scrollTo(0,currentIndex*step);
  drawRuler(ages[currentIndex]);
}
function goIndex(index,id){
  const next=Math.min(ages.length-1,Math.max(0,index));
  if(id) chosen.set(ages[next],id);
  window.scrollTo({top:next*step,behavior:'instant'});
  currentIndex=next;drawRuler(ages[next]);showScene(preferred(ages[next]));
}
function choosePerson(person){
  if(ages[currentIndex]===person.age && currentPerson.id===person.id){detail(person);return;}
  goIndex(ages.indexOf(person.age),person.id);
}
history.scrollRestoration='manual';
const seeker=$('#age-seek');
seeker.setAttribute('aria-valuemin',ages[0]);
seeker.setAttribute('aria-valuemax',ages.at(-1));
let dragOriginAge=35;
function seekAtPoint(event){
  const rect=seeker.getBoundingClientRect();
  const target=dragOriginAge+(event.clientY-(rect.top+rect.height/2))/(innerWidth<=600?30:42);
  const nearest=ages.reduce((best,age,index)=>Math.abs(age-target)<Math.abs(ages[best]-target)?index:best,0);
  if(nearest!==currentIndex)goIndex(nearest);
}
seeker.addEventListener('pointerdown',event=>{
  dragOriginAge=ageAtPosition(Math.max(0,Math.min(ages.length-1,scrollY/step)));
  seeker.setPointerCapture(event.pointerId);seekAtPoint(event);
});
seeker.addEventListener('pointermove',event=>{if(seeker.hasPointerCapture(event.pointerId))seekAtPoint(event);});
seeker.addEventListener('pointerup',event=>{if(seeker.hasPointerCapture(event.pointerId))seeker.releasePointerCapture(event.pointerId);});
seeker.addEventListener('keydown',event=>{
  const steps={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1,Home:-currentIndex,End:ages.length-1-currentIndex,PageDown:5,PageUp:-5};
  if(event.key in steps){event.preventDefault();event.stopPropagation();goIndex(currentIndex+steps[event.key]);}
});
window.addEventListener('scroll',onScroll,{passive:true});
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(measureTrack,85);});
document.addEventListener('keydown',e=>{
  if($('#drawer').open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,select,textarea')) return;
  const delta={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];
  if(delta){e.preventDefault();goIndex(currentIndex+delta);}
});
window.addEventListener('pageshow',e=>{if(e.persisted)measureTrack();});
function dialog(title,kicker,html){
  const box=$('#drawer');$('#dialog-kicker').textContent=kicker;
  $('#drawer-body').innerHTML=html;
  if(!box.open){focusBeforeDialog=document.activeElement;box.showModal();}
  box.setAttribute('aria-label',title);box.scrollTop=0;
}
function closeDialog(){if($('#drawer').open)$('#drawer').close();}
$('#drawer').addEventListener('close',()=>{
  openRecord=null;listState=null;
  if(focusBeforeDialog?.isConnected)focusBeforeDialog.focus({preventScroll:true});
  else $('#read-first').focus({preventScroll:true});
});
$('#drawer').addEventListener('click',e=>{
  if(e.target!==$('#drawer'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closeDialog();
});
function updateDetailSave(person){
  const button=$('[data-action="save-detail"]');
  if(button){button.textContent=saved.has(person.id)?'从收藏中移除':'收藏这则档案';button.setAttribute('aria-pressed',String(saved.has(person.id)));}
}
function detail(person){
  openRecord=person;
  const links=person.sources.map(s=>'<li>'+sourceLink(s.label,s.url)+'</li>').join('');
  const back=listState?'<button class="back" data-action="back-list">'+icon('back',14)+'返回人物列表</button>':'';
  const extra=person.motivation?'<h3 class="detail-label">官方授奖理由</h3><p class="body-copy" lang="en">'+escapeHtml(person.motivation)+'</p>':'';
  let content=back+'<div class="dialog-hero">'+miniPhoto(person,'dialog-face')+'<div><small>'+escapeHtml(person.field)+' · '+person.age+' 岁</small><h2 id="drawer-title">'+escapeHtml(person.name)+'</h2>'+(person.en!==person.name?'<p class="dialog-latin" lang="en">'+escapeHtml(person.en)+'</p>':'')+'</div></div>';
  content+='<h3 class="bio-title">'+escapeHtml(person.title)+'</h3><p class="body-copy">'+escapeHtml(person.story)+'</p>'+extra+'<div class="dates"><span>出生 · '+escapeHtml(person.birth)+'</span><span>事件 · '+escapeHtml(person.date)+'</span></div><h3 class="detail-label">资料出处</h3><ul class="source-list">'+links+'</ul>';
  const art=portrait(person);if(art)content+='<p class="image-attribution">'+sourceLink('肖像 · '+art.credit,art.source)+'&ensp;'+sourceLink(art.license,art.licenseUrl)+'</p>';
  content+='<div class="detail-buttons"><button class="primary" data-action="go-detail">进入 '+person.age+' 岁长廊</button><button class="secondary" data-action="save-detail"></button></div>';
  dialog(person.name,'PERSON ARCHIVE',content);updateDetailSave(person);
}
function openList(scope){
  listState={scope,age:ages[currentIndex],query:'',field:'',kind:'',page:0};
  renderList();
}
function renderList(){
  openRecord=null;
  const s=listState;
  const title=s.scope==='cohort'?'同在 '+s.age+' 岁':s.scope==='saved'?'我的收藏':'人物索引';
  const options=fields.map(f=>'<option value="'+escapeHtml(f)+'" '+(s.field===f?'selected':'')+'>'+escapeHtml(f)+'</option>').join('');
  const kindOptions=[['','全部里程碑'],['debut','作品与事业'],['award','首次获奖']].map(([v,label])=>'<option value="'+v+'" '+(s.kind===v?'selected':'')+'>'+label+'</option>').join('');
  const controls='<div class="dialog-tools"><label class="search-wrap">'+icon('search')+'<input id="search" type="search" aria-label="搜索姓名、作品、事件或年龄" placeholder="搜索姓名、作品、事件或年龄" value="'+escapeHtml(s.query)+'"></label><select id="filter-field" aria-label="按领域筛选"><option value="">全部领域</option>'+options+'</select><select id="filter-kind" aria-label="按里程碑筛选">'+kindOptions+'</select></div>';
  dialog(title,s.scope==='saved'?'SAVED ARCHIVES':'PERSON INDEX','<h2 id="drawer-title">'+title+'</h2>'+controls+'<p id="tally" class="list-tally" aria-live="polite"></p><div id="rows"></div><div id="pages" class="pager"></div><button class="method-btn" data-action="method">收录与年龄计算说明</button>');
  renderRows();
  $('#search').oninput=e=>{s.query=e.target.value;s.page=0;renderRows();};
  $('#filter-field').onchange=e=>{s.field=e.target.value;s.page=0;renderRows();};
  $('#filter-kind').onchange=e=>{s.kind=e.target.value;s.page=0;renderRows();};
}
function isAward(person){return !debutIds.has(person.id) || /获.*奖|赢得.*奖/.test(person.title);}
const searchText=new Map(people.map(p=>[p.id,normalized([p.name,p.en,p.title,p.story,p.field,p.year,...(p.tags||[]),p.id==='jackson'?'MJ':''].join(' '))]));
function renderRows(){
  const s=listState;
  const words=s.query.trim().replace(/(\d)\s+岁/g,'$1岁').split(/\s+/).filter(Boolean);
  const matches=people.filter(p=>{
    if(s.scope==='cohort' && p.age!==s.age || s.scope==='saved' && !saved.has(p.id)) return false;
    if(s.field && s.field!==p.field || s.kind && (s.kind==='award')!==isAward(p))return false;
    return words.every(word=>/^\d{1,3}岁?$/.test(word)?parseInt(word)===p.age:searchText.get(p.id).includes(normalized(word)));
  });
  const perPage=20,total=Math.max(1,Math.ceil(matches.length/perPage));s.page=Math.min(s.page,total-1);
  $('#tally').textContent=numberFormat.format(matches.length)+' 位人物'+(s.scope==='index'?' / 共 '+numberFormat.format(people.length)+' 位':'');
  $('#rows').innerHTML=matches.slice(s.page*perPage,(s.page+1)*perPage).map(p=>'<div class="list-row"><button class="row-person" data-detail="'+p.id+'">'+miniPhoto(p,'row-portrait')+'<span><strong>'+escapeHtml(p.name)+'</strong><small>'+escapeHtml(p.title)+'</small></span></button><span class="row-age">'+p.age+' 岁</span><button class="row-save" data-save="'+p.id+'" aria-label="'+(saved.has(p.id)?'取消收藏':'收藏')+escapeHtml(p.name)+'" aria-pressed="'+saved.has(p.id)+'">'+icon('bookmark')+'</button></div>').join('') || '<p class="no-results">'+(s.scope==='saved' && !saved.size?'收藏一则档案后，就能在这里重新找到它。':'没有符合条件的档案。可以更换关键词或筛选条件。')+'</p>';
  $('#pages').innerHTML=total<=1?'':'<button data-page-delta="-1" '+(s.page===0?'disabled':'')+'>上一页</button><small>'+(s.page+1)+' / '+total+'</small><button data-page-delta="1" '+(s.page+1===total?'disabled':'')+'>下一页</button>';
}
function showAges(){
  listState=null;openRecord=null;
  const cells=ages.map(age=>'<button data-jump="'+age+'" aria-current="'+(age===ages[currentIndex])+'"><b>'+age+'</b><small>'+groups.get(age).length+' 人</small></button>').join('');
  dialog('跳转年龄','AGE DIRECTORY','<h2 id="drawer-title">跳转年龄</h2><p class="sub">每一格都是有档案可读的年纪。选中一个年龄，进入那一年的长廊。</p><div class="age-grid">'+cells+'</div><button class="method-btn" data-action="method">收录与年龄计算说明</button>');
}
function showMethod(){
  openRecord=null;
  const back=listState?'<button class="back" data-action="back-list">'+icon('back',14)+'返回人物列表</button>':'';
  dialog('收录说明','COLLECTION NOTES',back+'<h2 id="drawer-title">收录说明</h2><p class="body-copy">长廊收录 '+numberFormat.format(people.length)+' 位人物，横跨 '+fields.length+' 个领域。每位人物对应一件有资料可查的事，如第一次出版长篇小说、创办品牌、执导电影或首次获得一项奖。</p><h3 class="detail-label">年龄与事件</h3><p class="body-copy">年龄以事件发生时的周岁计算。创作记录采用出版、上映或创办的时间；诺贝尔奖采用官方裁定日期，奥斯卡奖采用颁奖典礼日期。每条记录都附有资料出处。</p><h3 class="detail-label">人物肖像</h3><p class="body-copy">人物肖像取自公共领域与开放授权馆藏。拍摄或绘制的时间可能与事件年份不同。页面按屏幕裁切、缩放并调整色调，图像沿用各自许可。点击长廊的肖像来源或人物档案，可以查看作者和原图。诺奖中文释文的修订来源列在对应档案，沿用 '+sourceLink('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')+'。</p><h3 class="detail-label">沿刻度行走</h3><p class="body-copy">上下滚动或滑动即可切换年龄，也可以用方向键逐个查看。点击同龄人物可更换肖像，点击年龄数字旁的下拉键可跳转。收藏保存在当前浏览器。</p>');
}
function imageCredit(){
  const a=currentPhoto;if(!a)return;listState=null;openRecord=null;
  dialog('肖像来源','IMAGE CREDIT','<h2 id="drawer-title">'+escapeHtml(currentPerson.name)+'的肖像</h2><p class="body-copy">'+escapeHtml(a.credit)+'</p><p class="body-copy">长廊对图片进行了尺寸调整、取景裁切与色调处理。署名及许可沿用原档案。</p><div class="detail-buttons">'+sourceLink('查看原图',a.source)+sourceLink(a.license,a.licenseUrl)+'</div>');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.person){choosePerson(byId.get(d.person));return;}
  if(d.detail){detail(byId.get(d.detail));return;}
  if(d.save){toggleSave(byId.get(d.save));return;}
  if(d.jump){const age=Number(d.jump);closeDialog();goIndex(ages.indexOf(age));return;}
  if(d.pageDelta){listState.page+=Number(d.pageDelta);renderRows();$('#drawer').scrollTop=0;return;}
  switch(d.action){
    case 'home':chosen.set(35,'armstrong');goIndex(ages.indexOf(35));break;
    case 'prev':goIndex(currentIndex-1);break;
    case 'next':goIndex(currentIndex+1);break;
    case 'jump':showAges();break;
    case 'index':case 'saved':case 'cohort':openList(d.action);break;
    case 'read':listState=null;detail(currentPerson);break;
    case 'credit':imageCredit();break;
    case 'close':closeDialog();break;
    case 'save-feature':toggleSave(currentPerson);break;
    case 'save-detail':if(openRecord)toggleSave(openRecord);break;
    case 'go-detail':{
      const person=openRecord;if(!person)break;
      const photo=portrait(person);
      closeDialog();goIndex(ages.indexOf(person.age),photo && !badImages.has(person.id)?person.id:undefined);
      if(!photo)flash('进入 '+person.age+' 岁，同龄肖像展出中');break;
    }
    case 'method':showMethod();break;
    case 'back-list':renderList();break;
  }
});
document.addEventListener('error',e=>{
  if(!(e.target instanceof HTMLImageElement) || !e.target.matches('.mini-image,.row-portrait,.dialog-face'))return;
  const fallback=document.createElement('span');fallback.className=e.target.className+' row-initial';
  const row=e.target.closest('[data-person],[data-detail]');
  const person=byId.get(row?.dataset.person||row?.dataset.detail)||openRecord;
  fallback.textContent=person?.age ?? '';fallback.setAttribute('aria-hidden','true');e.target.replaceWith(fallback);
},true);
measureTrack();
showScene(currentPerson,true);
