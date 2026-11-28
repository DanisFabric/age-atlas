'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const paths = {
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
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
const people=window.reviewedPeople();
const byId=new Map(people.map(person=>[person.id,person]));
const groups=new Map();
for(const person of people){
  for(let age=person.age; age<=(person.ageMax || person.age); age++){
    if(!groups.has(age)) groups.set(age,[]);
    groups.get(age).push(person);
  }
}
const ages=[...groups.keys()].sort((a,b)=>a-b);
const fields=[...new Set(people.map(p=>p.field))];
const badImages=new Set();

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function portrait(person){
  if(!person) return null;
  const local=window.portraits?.[person.en];
  if(local) return {file:local.file,src:local.file,source:local.url,credit:local.credit,license:local.license,licenseUrl:local.licenseUrl};
  const listed=window.portraitMap?.[person.portraitKey]||window.portraitMap?.[person.id]||window.portraitMap?.[person.qid]||window.portraitMap?.[person.en];
  const reviewed=window.reviewedPortraits?.[person.id]||window.screenPortraits?.[person.id];
  const other=listed?.file ? listed : reviewed || listed;
  if(!other || !(other.file||other.url)) return null;
  return {...other,src:other.file||other.url};
}
function preferred(age){
  const members=groups.get(age);
  const representative=byId.get(window.featuredByAge?.[age]?.id);
  return members.includes(representative) ? representative : members[0];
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
function saveLabel(p){return tr(saved.has(p.id)?'取消收藏':'收藏')+' '+personName(p);}
function syncSaved(){
  const count=$('#saved-count');count.textContent=saved.size;count.hidden=!saved.size;
  const control=$('[data-action="save-feature"]');
  control.setAttribute('aria-pressed',String(saved.has(currentPerson.id)));
  control.setAttribute('aria-label',saveLabel(currentPerson));
}
function toggleSave(person){
  if(saved.has(person.id)) saved.delete(person.id);else saved.add(person.id);
  let stored=true;try{localStorage.setItem('age-atlas.saved',JSON.stringify([...saved]));}catch{stored=false;}
  syncSaved();
  flash(tr(stored?(saved.has(person.id)?'已加入收藏':'已移出收藏'):'已更新本次浏览的收藏'));
  if($('#drawer').open && openRecord) updateDetailSave(person);
  else if($('#drawer').open && listState) renderRows();
}
function heroSentence(person){
  // Artwork and publication titles carry their own punctuation.
  let text=entryText(person).title;
  if(language==='en')return /[.!?]$/.test(text)?text:text+'.';
  return /[。！？]$/.test(text)?text:text+'。';
}
function updateFeature(person){
  $('#feature-age').textContent=recordAge(person);
  $('#feature-name').textContent=personName(person);
  $('#feature-name').classList.toggle('long-name',personName(person).length>(language==='en'?23:12));
  $('#feature-en').textContent=person.en;
  $('#feature-en').hidden=language==='en' || person.en===person.name;
  $('#feature-field').textContent=tr(person.field);
  $('#feature-year').textContent=localized(person.year+' 年',String(person.year));
  $('#feature-achievement').textContent=heroSentence(person);
  const background=entryText(person).before;
  const firstSentence=background.match(language==='en'?/^.+?[.!?](?=\s|$)/:/^[^。！？]+[。！？]/)?.[0] || background;
  $('#feature-before').textContent=firstSentence;
  $('#live').textContent=[ageText(recordAge(person)),personName(person),entryText(person).title].join(' · ');
  syncSaved();
}
function miniPhoto(person,className){
  const asset=portrait(person);
  if(asset && !badImages.has(person.id)){
    let preview=asset.src;
    if(asset.file && asset.file.startsWith('portraits/') && asset.file.endsWith('.jpg')){
      preview=asset.file.replace('portraits/','thumbs/');
    }else if(preview.startsWith('https://upload.wikimedia.org/wikipedia/commons/')){
      const base='https://upload.wikimedia.org/wikipedia/commons/';
      const path=preview.slice(base.length);
      if(path.startsWith('thumb/')) preview=preview.replace(/\/\d+px-([^/]+)$/,'/120px-$1');
      else if(/\.(jpg|jpeg|png)$/i.test(path)) preview=base+'thumb/'+path+'/120px-'+path.split('/').pop();
    }
    return '<img class="'+className+'" alt="" width="160" height="200" src="'+escapeHtml(preview)+'" loading="lazy" decoding="async">';
  }
  return '<span aria-hidden="true" class="'+className+' row-initial">'+person.age+'</span>';
}
function syncRuler(){
  const age=ages[currentIndex];
  $('#ruler-current').textContent=age;
  $('#age-seek').setAttribute('aria-valuenow',age);
  $('#age-seek').setAttribute('aria-valuetext',ageText(age)+' · '+peopleCount(groups.get(age).length));
  $('[data-action="prev"]').disabled=currentIndex===0;
  $('[data-action="next"]').disabled=currentIndex===ages.length-1;
}
function updateShelf(){
  const age=ages[currentIndex],members=groups.get(age);
  const ranked=window.featuredByAge[age]?.companions;
  let picks=ranked ? ranked.map(id=>byId.get(id)).filter(Boolean) : members.slice(0,4);
  if(!picks.some(p=>p.id===currentPerson.id)) picks=[currentPerson,...picks].slice(0,4);
  $('#cohort-heading').textContent=cohortText(age);
  $('#cohort-count').textContent=localized(members.length+' 位',String(members.length));
  $('#companions').innerHTML=picks.map(p=>'<button class="mini-person" data-person="'+p.id+'" aria-label="'+escapeHtml(localized('查看'+p.name+'的这一年','View '+p.en))+'" aria-pressed="'+(p.id===currentPerson.id)+'">'+miniPhoto(p,'mini-image')+'<span><strong>'+escapeHtml(personName(p))+'</strong><small>'+escapeHtml(tr(p.field))+' · '+p.year+'</small></span></button>').join('');
}
async function loadImage(url){
  const image=new Image();image.decoding='async';image.alt='';
  image.src=url;await image.decode();return image;
}
function mountPortrait(layer,image,asset,late){
  const neededWidth=innerWidth<=600?innerWidth:innerWidth*.75;
  layer.classList.toggle('archive-print',neededWidth/image.naturalWidth>1.32);
  layer.style.setProperty('--source-width',image.naturalWidth+'px');
  layer.style.setProperty('--portrait-ground','url("'+encodeURI(image.src).replaceAll('"','%22')+'")');
  if(late) image.classList.add('late-portrait');
  layer.replaceChildren(image);
  currentPhoto=asset;
  $('[data-action="credit"]').hidden=false;
}
function mountTitle(layer,person){
  const sheet=document.createElement('div'), year=document.createElement('span'), signature=document.createElement('strong');
  sheet.className='type-ground';year.textContent=person.year;signature.textContent=personName(person);
  const cohort=groups.get(ages[currentIndex]) || [];
  const peers=cohort.filter(peer=>peer.id!==person.id).slice(0,12);
  if(peers.length){
    const registry=document.createElement('div');
    registry.className='registry-names';
    for(const peer of peers){
      const name=document.createElement('span');
      name.textContent=personName(peer);registry.append(name);
    }
    sheet.append(registry);
  }
  sheet.append(year,signature);layer.replaceChildren(sheet);
  layer.classList.remove('archive-print');
  currentPhoto=null;$('[data-action="credit"]').hidden=true;
}
async function showScene(person,immediate=false){
  const token=++sceneToken,asset=portrait(person);
  syncRuler();
  const request=asset && !badImages.has(person.id)
    ? loadImage(fullImage(person,asset)).catch(()=>{badImages.add(person.id);return null;})
    : Promise.resolve(null);
  const transition=immediate || reducedMotion.matches ? 0 : 150;
  if(transition) $('#feature').classList.add('leaving');
  let ready=null;
  request.then(image=>{ready=image;});
  // Never make an age change wait on a remote archive server.
  if(transition) await new Promise(resolve=>setTimeout(resolve,transition));
  else await Promise.race([request,new Promise(resolve=>setTimeout(resolve,75))]);
  if(token!==sceneToken)return;
  currentPerson=person;
  const exposures=$$('.exposure'),next=immediate?displayedScene:1-displayedScene,layer=exposures[next];
  layer.style.setProperty('--focus',asset?.position||'50% 28%');
  layer.style.setProperty('--mobile-focus',asset?.position||'50% 16%');
  if(ready)mountPortrait(layer,ready,asset,false);
  else mountTitle(layer,person);
  layer.classList.add('active');exposures[1-next].classList.remove('active');
  displayedScene=next;updateFeature(person);updateShelf();
  $('#feature').classList.remove('leaving');
  if(!ready){
    const image=await request;
    if(token===sceneToken && image)mountPortrait(layer,image,asset,true);
  }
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
  const pick=id && groups.get(ages[next]).includes(byId.get(id)) ? byId.get(id) : preferred(ages[next]);
  window.scrollTo({top:next*step,behavior:'instant'});
  currentIndex=next;drawRuler(ages[next]);showScene(pick);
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
let dialogView='';
function dialog(title,kicker,html){
  dialogView=kicker;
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
  if(button){button.textContent=tr(saved.has(person.id)?'从收藏中移除':'收藏这则档案');button.setAttribute('aria-pressed',String(saved.has(person.id)));}
}
function backButton(){
  return listState ? '<button class="back" data-action="back-list">'+icon('back',14)+tr('返回人物列表')+'</button>' : '';
}
function featuredNote(person){
  const featured=window.featuredByAge?.[ages[currentIndex]]?.id===person.id ? window.featuredByAge[ages[currentIndex]] : window.featuredByAge?.[person.age];
  if(featured?.id!==person.id) return '';
  const reason=localized(featured.reasonZh,featured.reasonEn);
  const link=featured.sourceUrl || featured.url || person.sources[0].url;
  return '<aside class="featured-note"><h3>'+tr('本岁代表')+' · '+ageText(recordAge(person))+'</h3><p>'+escapeHtml(reason)+'</p>'+sourceLink(tr('来源'),link)+'</aside>';
}
function detail(person){
  openRecord=person;
  const record=entryText(person);
  const name=personName(person);
  const links=person.sources.map((source,i)=>'<li>'+sourceLink(language==='en' ? record.sourceLabels?.[i] || new URL(source.url).hostname : source.label,source.url)+'</li>').join('');
  const subtitle=language!=='en' && person.en!==person.name ? '<p class="dialog-latin" lang="en">'+escapeHtml(person.en)+'</p>' : '';
  let content=backButton()+'<div class="dialog-hero">'+miniPhoto(person,'dialog-face')+'<div><small>'+escapeHtml(tr(person.field))+' · '+ageText(recordAge(person))+'</small><h2 id="drawer-title">'+escapeHtml(name)+'</h2>'+subtitle+'</div></div>';
  content+='<h3 class="detail-label">'+tr('转折之前')+'</h3><p class="body-copy">'+escapeHtml(record.before)+'</p>';
  content+='<h3 class="bio-title">'+escapeHtml(record.title)+'</h3><p class="body-copy">'+escapeHtml(record.story)+'</p>';
  content+='<h3 class="detail-label">'+tr('最早的反响')+'</h3><p class="body-copy">'+escapeHtml(record.breakthroughEvidence)+'</p>'+featuredNote(person);
  content+='<div class="dates"><span>'+tr('出生')+' · '+escapeHtml((language==='en' && person.birthEn) || dateText(person.birth))+'</span><span>'+tr('事件')+' · '+escapeHtml((language==='en' && person.dateEn) || dateText(person.date))+'</span></div><h3 class="detail-label">'+tr('资料出处')+'</h3><ul class="source-list">'+links+'</ul>';
  const art=portrait(person);
  if(art)content+='<p class="image-attribution">'+sourceLink(tr('肖像')+' · '+art.credit,art.source)+'&ensp;'+sourceLink(art.license,art.licenseUrl)+'</p>';
  const go=localized('在长廊中查看','View in the gallery');
  content+='<div class="detail-buttons"><button class="primary" data-action="go-detail">'+go+'</button><button class="secondary" data-action="save-detail"></button></div>';
  dialog(name,'PERSON ARCHIVE',content);updateDetailSave(person);
}
function openList(scope){
  listState={scope,age:ages[currentIndex],query:'',field:'',page:0};
  renderList();
}
function renderList(){
  openRecord=null;
  const s=listState;
  const title=s.scope==='cohort'?cohortText(s.age):tr(s.scope==='saved'?'我的收藏':'人物索引');
  const options=fields.map(f=>'<option value="'+escapeHtml(f)+'" '+(s.field===f?'selected':'')+'>'+escapeHtml(tr(f))+'</option>').join('');
  const controls='<div class="dialog-tools"><label class="search-wrap">'+icon('search')+'<input id="search" type="search" aria-label="'+tr('搜索姓名、作品、事件或年龄')+'" placeholder="'+tr('搜索姓名、作品、事件或年龄')+'" value="'+escapeHtml(s.query)+'"></label><select id="filter-field" aria-label="'+tr('按领域筛选')+'"><option value="">'+tr('全部领域')+'</option>'+options+'</select></div>';
  dialog(title,s.scope==='saved'?'SAVED ARCHIVES':'PERSON INDEX','<h2 id="drawer-title">'+title+'</h2>'+controls+'<p id="tally" class="list-tally" aria-live="polite"></p><div id="rows"></div><div id="pages" class="pager"></div><button class="method-btn" data-action="method">'+tr('收录与年龄计算说明')+'</button>');
  renderRows();
  $('#search').oninput=e=>{s.query=e.target.value;s.page=0;renderRows();};
  $('#filter-field').onchange=e=>{s.field=e.target.value;s.page=0;renderRows();};
}
const searchText=new Map(people.map(p=>[p.id,normalized([p.name,p.en,p.title,p.story,p.field,p.year,inEnglish(p)?.title,inEnglish(p)?.story,englishLabels[p.field],...(p.tags||[])].join(' '))]));
function renderRows(){
  const s=listState;
  const words=s.query.trim().replace(/\bage\s+(\d+)/gi,'$1').replace(/(\d)\s+岁/g,'$1岁').split(/\s+/).filter(Boolean);
  const pool=s.scope==='cohort' ? groups.get(s.age) : people;
  const matches=pool.filter(p=>{
    if(s.scope==='saved' && !saved.has(p.id)) return false;
    if(s.field && s.field!==p.field)return false;
    if(words.length===1 && /^m\.?j\.?$/i.test(words[0])) return p.id==='jackson';
    return words.every(word=>/^\d{1,3}岁?$/.test(word)?(parseInt(word)>=p.age && parseInt(word)<=(p.ageMax||p.age)):searchText.get(p.id).includes(normalized(word)));
  });
  let precision='';
  if(s.scope==='cohort'){
    const uncertain=p=>p.confidence==='approximate' || p.ageMax>p.age;
    matches.sort((a,b)=>Number(uncertain(a))-Number(uncertain(b)));
    const ranges=matches.filter(uncertain).length;
    if(ranges) precision=localized(' · '+(matches.length-ranges)+' 位可确定周岁，'+ranges+' 位为估龄或区间',' · '+(matches.length-ranges)+' exact, '+ranges+' approximate or ranged');
  }
  const perPage=20,total=Math.max(1,Math.ceil(matches.length/perPage));s.page=Math.min(s.page,total-1);
  $('#tally').textContent=peopleCount(matches.length)+(s.scope==='index'?' / '+localized('共 '+numberFormat.format(people.length)+' 位',numberFormat.format(people.length)+' total'):precision);
  $('#rows').innerHTML=matches.slice(s.page*perPage,(s.page+1)*perPage).map(p=>'<div class="list-row"><button class="row-person" data-detail="'+p.id+'">'+miniPhoto(p,'row-portrait')+'<span><strong>'+escapeHtml(personName(p))+'</strong><small>'+escapeHtml(entryText(p).title)+'</small></span></button><span class="row-age">'+ageText(recordAge(p))+'</span><button class="row-save" data-save="'+p.id+'" aria-label="'+escapeHtml(saveLabel(p))+'" aria-pressed="'+saved.has(p.id)+'">'+icon('bookmark')+'</button></div>').join('') || '<p class="no-results">' +tr(s.scope==='saved' && !saved.size?'收藏一则档案后，就能在这里重新找到它。':'没有符合条件的档案。可以更换关键词或筛选条件。')+'</p>';
  if(s.scope==='index' && s.query.trim()) $('#rows').innerHTML+='<button class="method-btn" data-action="audit-search">'+localized('在旧版复核记录中查找','Search the review of earlier entries')+'</button>';
  $('#pages').innerHTML=total<=1?'':'<button data-page-delta="-1" '+(s.page===0?'disabled':'')+'>'+tr('上一页')+'</button><small>'+(s.page+1)+' / '+total+'</small><button data-page-delta="1" '+(s.page+1===total?'disabled':'')+'>'+tr('下一页')+'</button>';
}
function showAges(){
  listState=null;openRecord=null;
  const cells=ages.map(age=>'<button data-jump="'+age+'" aria-current="'+(age===ages[currentIndex])+'"><b>'+age+'</b><small>'+localized(groups.get(age).length+' 人',peopleCount(groups.get(age).length))+'</small></button>').join('');
  dialog(tr('跳转年龄'),'AGE DIRECTORY','<h2 id="drawer-title">'+tr('跳转年龄')+'</h2><p class="sub">'+tr('每一格都是有档案可读的年纪。选中一个年龄，进入那一年的长廊。')+'</p><div class="age-grid">'+cells+'</div><button class="method-btn" data-action="method">'+tr('收录与年龄计算说明')+'</button>');
}
let auditQuery='', auditFilter='', auditPage=0, auditLoading;
function auditMatch(old){
  return byId.get(old.id) || people.find(p=>(old.qid && p.qid===old.qid) || normalized(p.en)===normalized(old.en));
}
function renderAuditRows(){
  const key=normalized(auditQuery);
  const rows=window.auditLedger.concat(window.additionalReviews || []).filter(p=>{
    if(auditFilter==='earlier' && !p.earlier && p.withdrawal?.basis!=='earlier-evidence' || auditFilter==='revised' && !auditMatch(p))return false;
    return !key || [p.name,p.en].some(v=>normalized(v).includes(key));
  });
  const perPage=16, pages=Math.max(1,Math.ceil(rows.length/perPage));
  auditPage=Math.min(auditPage,pages-1);
  $('#audit-tally').textContent=peopleCount(rows.length);
  $('#audit-rows').innerHTML=rows.slice(auditPage*perPage,(auditPage+1)*perPage).map(old=>{
    const revised=auditMatch(old);
    const earlier=old.earlier ? '<div class="prior-evidence"><small>'+localized('此前已有认可','Evidence of earlier recognition')+' · '+old.earlier.year+'</small><p>'+escapeHtml(localized(old.earlier.title,old.earlier.titleEn))+' '+sourceLink(tr('来源'),old.earlier.url)+'</p></div>' : '';
    const withdrawal=old.withdrawal ? '<div class="prior-evidence"><small>'+localized('撤下原因','Why this milestone was withdrawn')+'</small><p>'+escapeHtml(localized(old.withdrawal.zh,old.withdrawal.en))+' '+sourceLink(tr('来源'),old.withdrawal.url)+'</p></div>' : '';
    const status=revised ? '<button class="method-btn" data-detail="'+escapeHtml(revised.id)+'">'+localized('阅读已复核的起点','Read the revised breakthrough')+' · '+ageText(recordAge(revised))+'</button>' : '<small>'+localized('已撤下 · 尚缺足以确定起点的资料','Withdrawn · Early career evidence needed')+'</small>';
    return '<article class="audit-row"><b>'+escapeHtml(personName(old))+'</b><p>'+localized('原节点','Earlier entry')+' · '+ageText(old.age)+' · '+sourceLink(entryTextForAudit(old),old.url)+'</p>'+earlier+withdrawal+status+'</article>';
  }).join('');
  $('#audit-pages').innerHTML=pages<2?'':'<button data-audit-delta="-1" '+(auditPage===0?'disabled':'')+'>'+tr('上一页')+'</button><small>'+(auditPage+1)+' / '+pages+'</small><button data-audit-delta="1" '+(auditPage+1===pages?'disabled':'')+'>'+tr('下一页')+'</button>';
}
function entryTextForAudit(old){return localized(old.title,old.titleEn);}
async function showAudit(){
  openRecord=null;listState=null;
  const title=localized('人物节点的复核记录','Milestone review');
  const auditOptions=[['',localized('全部处理结果','All review outcomes')],['earlier',localized('已找到更早认可','Earlier recognition documented')],['revised',localized('已补充起点档案','Revised breakthrough available')]].map(([v,t])=>'<option value="'+v+'" '+(v===auditFilter?'selected':'')+'>'+t+'</option>').join('');
  dialog(title,'COLLECTION REVIEW','<h2 id="drawer-title">'+title+'</h2><p class="body-copy">'+localized('这里保留旧版人物及其原来关联的事件，便于查询每个节点的处理结果。','Look up an earlier entry to see its former milestone and whether a revised story is available.')+'</p><div class="dialog-tools"><label class="search-wrap">'+icon('search')+'<input type="search" id="audit-search" aria-label="'+localized('查找原有人物','Find an original entry')+'" placeholder="'+localized('输入人物姓名','Enter a name')+'" value="'+escapeHtml(auditQuery)+'"></label><select id="review-outcome" aria-label="'+localized('筛选处理结果','Filter review outcomes')+'">'+auditOptions+'</select></div><p class="list-tally" id="audit-tally"></p><div id="audit-rows"></div><div id="audit-pages" class="pager"></div>');
  if(!window.auditLedger){
    auditLoading ||= new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='audit-ledger.js';script.onload=resolve;script.onerror=()=>{script.remove();reject();};document.head.append(script);
    });
    try{await auditLoading;}catch{auditLoading=null;if($('#audit-rows')) $('#audit-rows').textContent=localized('复核记录暂时无法载入，请重新打开。','The review could not load. Reopen it to try again.');return;}
  }
  if(dialogView!=='COLLECTION REVIEW' || !$('#drawer').open) return;
  $('#review-outcome').onchange=e=>{auditFilter=e.target.value;auditPage=0;renderAuditRows();};
  $('#audit-search').oninput=e=>{auditQuery=e.target.value;auditPage=0;renderAuditRows();};
  renderAuditRows();
}
function showMethod(){
  openRecord=null;
  const count=numberFormat.format(people.length);
  const intro=localized('这里有 '+count+' 位人物的起步经历。每篇都交代此前的生活、打开局面的那件事，以及谁最早作出了回应。','These '+count+' stories trace the start of a career. Each describes the person’s earlier life, a turning point and the first evidence that others took notice.');
  const review=window.auditSummary;
  const progress=localized('其中 '+review.revisedOriginal+' 位已有新的起点档案，另有 '+review.awaiting+' 位的首次突破仍待补证。','Of these, '+review.revisedOriginal+' have a revised story and '+review.awaiting+' await evidence.');
  const notes=[
    [localized('怎样判断起点','What qualifies'),localized('我们寻找的是早年生活里发生的变化：有人愿意刊登一篇文章、购买一件作品、采用一项发现，或为下一步提供机会。普通工作和训练写在背景里。若资料已经提到更早的公开成绩，就继续往前查。对成果与认可相隔多年的发现，有实物或论文可定年时，按成果产生的时间呈现，另写它何时被采用。已经成名后的奖项、改行或走向国际，不作为首次突破。','We look for a change in a person’s prospects: a reader, buyer, collaborator or institution took a concrete interest in their work. Routine employment and training belong in the background. Evidence of an earlier public achievement sends us further back. When a surviving object or paper dates a discovery, we distinguish when it was made from when others adopted it. A later honor, career change or international expansion after earlier recognition does not qualify.')],
    [tr('年龄与事件'),localized('有出生日期时按周岁计算。主办方的同期公告直接记载年龄时，沿用该记录。一个转折可能延续数月或数年；刻度取档案中写明的起始事件，反响另列。资料只能确定年份且跨越生日时，两岁之间用短线连接，在对应的刻度都可找到同一篇档案。','Ages are calculated from birthdays or taken from contemporary records that explicitly give the person’s age. Reception can follow months or years later. When the date is uncertain or accounts disagree, the story gives the possible ages and appears at each corresponding tick.')],
    [tr('选择依据'),localized('每个年龄优先展出有确切年龄、且其后作品或贡献影响深远的人物。同龄代表属于编辑选择，档案中可查看依据。','The first portrait at each age is an editorial choice, weighing documented age and the reach of the person’s subsequent contribution. Its entry explains the choice.')],
    [localized('旧档案如何处理','Review of the earlier collection'),localized('旧版的 1,663 位候选人已全部退出原有时间线。获奖日期只能证实领奖；重新进入长廊须有独立的起步证据。例如，15 岁的金已代表学校在州级比赛中演讲公民权利。26 岁领导公交抵制运动、35 岁获诺贝尔和平奖，都是随后发生的事。','All 1,663 candidates from the earlier collection had their original milestones withdrawn. Re-entry requires biographical evidence for an early breakthrough. King represented his school in a state oratorical competition at 15, led the Montgomery bus boycott at 26 and received the peace prize at 35.')+' '+progress+' '+localized('复核索引中有 '+review.priorRecognition+' 位附有早于原节点的具体荣誉或事业记录。','For '+review.priorRecognition+' earlier entries, the review cites a documented achievement predating the former milestone.')],
    [tr('人物肖像'),localized('肖像可能摄于人物成名之后。点击图片来源可以查看原图、作者和许可。','Portraits may date from later life. Open the image credit for the original, the photographer or artist, and the license.')],
    [tr('沿刻度行走'),tr('上下滚动或滑动即可切换年龄，也可以用方向键逐个查看。点击同龄人物可更换肖像，点击年龄数字旁的下拉键可跳转。收藏保存在当前浏览器。')]
  ];
  dialog(tr('收录说明'),'COLLECTION NOTES',backButton()+'<h2 id="drawer-title">'+tr('收录说明')+'</h2><p class="body-copy">'+intro+'</p>'+notes.map(([title,body])=>'<h3 class="detail-label">'+title+'</h3><p class="body-copy">'+body+'</p>').join('')+'<button class="method-btn" data-action="audit">'+localized('查询人物与已撤下的节点','Search the milestone review')+'</button>');
}
function imageCredit(){
  const a=currentPhoto;if(!a)return;listState=null;openRecord=null;
  const title=localized(currentPerson.name+'的肖像','Portrait of '+currentPerson.en);
  dialog(title,'IMAGE CREDIT','<h2 id="drawer-title">'+escapeHtml(title)+'</h2><p class="body-copy">'+escapeHtml(a.credit)+'</p><p class="body-copy">'+tr('长廊对图片进行了尺寸调整、取景裁切与色调处理。署名及许可沿用原档案。')+'</p><div class="detail-buttons">'+sourceLink(tr('查看原图'),a.source)+sourceLink(a.license,a.licenseUrl)+'</div>');
}
function switchLanguage(){
  language=language==='zh'?'en':'zh';
  try{localStorage.setItem('age-atlas.language',language);}catch{}
  try{const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}catch{}
  applyLanguage();updateFeature(currentPerson);updateShelf();syncRuler();
  const exposed=$('.exposure.active');
  if(exposed?.querySelector('.type-ground'))mountTitle(exposed,currentPerson);
  if(!$('#drawer').open)return;
  switch(dialogView){
    case 'PERSON ARCHIVE':detail(openRecord);break;
    case 'PERSON INDEX':case 'SAVED ARCHIVES':renderList();break;
    case 'AGE DIRECTORY':showAges();break;
    case 'COLLECTION NOTES':showMethod();break;
    case 'COLLECTION REVIEW':showAudit();break;
    case 'IMAGE CREDIT':imageCredit();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.person){choosePerson(byId.get(d.person));return;}
  if(d.detail){detail(byId.get(d.detail));return;}
  if(d.save){toggleSave(byId.get(d.save));return;}
  if(d.jump){const age=Number(d.jump);closeDialog();goIndex(ages.indexOf(age));return;}
  if(d.auditDelta){auditPage+=Number(d.auditDelta);renderAuditRows();$('#drawer').scrollTop=0;return;}
  if(d.pageDelta){listState.page+=Number(d.pageDelta);renderRows();$('#drawer').scrollTop=0;return;}
  switch(d.action){
    case 'language':switchLanguage();break;
    case 'home':goIndex(ages.indexOf(35));break;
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
      const target=groups.get(ages[currentIndex]).includes(person)?currentIndex:ages.indexOf(person.age);
      closeDialog();goIndex(target,person.id);break;
    }
    case 'audit-search':auditFilter='';auditQuery=listState?.query.trim()||'';auditPage=0;showAudit();break;
    case 'audit':auditFilter='';auditQuery='';auditPage=0;showAudit();break;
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
applyLanguage();
measureTrack();
showScene(currentPerson,true);
