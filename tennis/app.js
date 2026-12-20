const $=q=>document.querySelector(q)
const courts=[
 ['Épi Pampelonne','Saint-Tropez','Clay','Behind the dunes of Pampelonne, a pocket of red clay sits between bamboo and palms. Come for the morning light, then walk down to the sea.',24,78,'epi-baie-de-pampelonne'],
 ['Grand-Hôtel du Cap-Ferrat','Saint-Jean-Cap-Ferrat','Clay','A garden court tucked into the hillside. Tall cypresses frame a sliver of Mediterranean blue beyond the baseline.',73,32,'grand-hotel-du-cap-ferrat-a-four-seasons'],
 ['Hôtel Cap Estel','Èze','Hard','Play at the edge of a private peninsula, with the Mediterranean just beyond the fence and the hotel gardens rising above you.',87,23,'hotel-cap-estel'],
 ['Mouratoglou Academy','Biot','Hard','A different rhythm on the Riviera. Blue courts set among wooded hills bring the intensity of a training campus to the coast.',49,44,'mouratoglou-tennis-academy']
]
for(const g of europe){
 courts.push([g.name,g.city,g.surfaces[0],g.story,null,null,g.slug])
 guides.push({...g,count:g.images.length})
}
const countryOf=i=>guides[i].country||'France'
const surfacesOf=i=>guides[i].surfaces||[courts[i][2]]
const collections=[
 ['Coastal courts',2,[2,0,4,7,21,25,33]],
 ['Riviera icons',1,[1,2,0,3,33]],
 ['Clay classics',0,courts.flatMap((_,i)=>surfacesOf(i).includes('Clay')?[i]:[])],
 ['Hard courts',3,courts.flatMap((_,i)=>surfacesOf(i).includes('Hard')?[i]:[])],
 ['Island escapes',13,[4,5,6,9,11,13,15,16,17,27]],
 ['By the lake',18,[18,19,23]],
 ['Tennis academies',28,[3,6,8,10,28]],
 ['The Algarve',30,[24,25,26,29,30]]
]
const icons={profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',ball:'<circle cx="12" cy="12" r="10"/><path d="M4 6q12 4 14-2M6 20q0-9 14-2"/>',arrow:'<path d="M3 12h18m-8-8 8 8-8 8"/>',up:'<path d="M5 19 19 5M5 5h14v14"/>',heart:'<path d="M12 21 3.8 13A5.7 5.7 0 0 1 12 5a5.7 5.7 0 0 1 8.2 8Z"/>',map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',discover:'<circle cx="12" cy="12" r="10"/><path d="m16 7-2 7-6 3 2-7Z"/>',passport:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="4"/><path d="M8 10h8m-7 7h6"/>',pin:'<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13Z"/><circle cx="12" cy="9" r="3"/>',close:'<path d="M5 5l14 14M19 5 5 19"/>'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
const journal=document.documentElement.classList.contains('riviera')
const travelEdition=document.documentElement.matches('.aman,.riviera,.modern')
const logo='<a class="brand" href="#discover"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M3 14Q23 19 26 3M14 37Q17 21 37 26"/></svg>The Tennis Map</a>'
const signedIn=()=>localStorage.rivieraSession!=='guest'
function profile(){
 return signedIn()&&localStorage.riviera?JSON.parse(localStorage.riviera):{saved:[],played:[],paid:false}
}
function switchProfile(active){
 localStorage.rivieraSession=active?'demo':'guest'
 refreshProfile()
}
function refreshProfile(){
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 state=profile()
 tab='saved'
 resetMapChoices()
 render()
 scrollTo(0,0)
}
window.addEventListener('storage',e=>{
 if(e.key==='rivieraSession'||e.key===null)refreshProfile()
})
function guestScreen(){
 return `<div class="guest"><div class="label">Guest mode</div><h3>Your tennis passport</h3><p>Sign back in to see your saved courts, visits, reviews and demo pass on this device.</p><button class="cta" onclick="switchProfile(true)">Sign in to demo ${icon('arrow')}</button></div>`
}
function requestLogin(){
 const d=$('dialog')
 d.innerHTML='<button class="close" aria-label="Close" onclick="this.parentNode.close()">'+icon('close')+'</button>'+guestScreen()
 d.showModal()
}
let state=profile(),slide=0,sel=0,tab='saved'
const all=courts.map((_,i)=>i),photos=['cover',2,1,0],places=['French Riviera','Èze','Cap-Ferrat','Saint-Tropez']
function toggle(i,key='saved'){
 if(!signedIn())return requestLogin()
 const a=state[key]
 if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i)
 persist()
 if(key==='played'&&a.includes(i))play($('.passportStamp'),[{opacity:0,scale:1.4},{opacity:1,scale:.94,offset:.7},{scale:1}],330)
 if(key==='saved'&&a.includes(i))document.querySelectorAll('[data-heart="'+i+'"] svg').forEach(el=>play(el,[{scale:.75},{scale:1.18,offset:.55},{scale:1}],330))
}
function persist(){if(!signedIn())return refreshProfile();localStorage.riviera=JSON.stringify(state);render()}
function heart(i){return `<button data-heart="${i}" class="heart ${state.saved.includes(i)?'filled':''}" aria-label="Save ${courtTitle(i)}" aria-pressed="${state.saved.includes(i)}" onclick="toggle(${i})">${icon('heart')}</button>`}
const row=(a,b)=>'<div class="row">'+a+b+'</div>'
const freeCourts=new Set(['epi-baie-de-pampelonne','hotel-cap-estel'])
const isFree=i=>freeCourts.has(courts[i][6])
const canView=i=>isFree(i)||state.paid
const courtTitle=i=>canView(i)?courts[i][0]:courts[i][2]+' court in '+countryOf(i)
const accessSummary=()=>all.filter(isFree).length+' free · '+all.filter(i=>!isFree(i)).length+' premium'
function badge(i){
 const label=isFree(i)?'Free':state.paid?'Unlocked':'Premium'
 return `<span class="access ${label.toLowerCase()}">${label}</span>`
}
function preview(i){
 const [name,city,,,x,y]=courts[i]
 return `<a class="preview" href="#map/${i}" aria-label="Show ${name} on map">
 <div id="geo"></div>
 <div class="row"><div><strong>${city}, ${countryOf(i)}</strong><small>Approximate location</small></div>Show on map ${icon('up')}</div></a>`
}
function grid(ids,groups=false,numbers=null){return '<div class="grid">'+ids.map(i=>{
 let [name,loc,members]=groups?collections[i]:courts[i]
 const locked=!groups&&!canView(i)
 if(locked)name=courtTitle(i)
 return `<article${numbers?.has(i)?' data-court="'+i+'"':''}><a href="#${groups?'collection':'court'}/${i}"><div class="pic"><img loading="lazy" src="${groups?loc+'.jpg':imagePath(i,0)}" alt="${name}">${numbers?.has(i)?'<span class="mapNumber">'+numbers.get(i)+'</span>':''}${groups?'<span class="tag">'+members.length+' courts</span>':badge(i)}</div>${row('<h3>'+name+'</h3>',icon('up'))}<small>${groups?'Europe':locked?'Premium · '+guides[i].tags.join(' · '):loc+', '+countryOf(i)+' · '+members}</small></a>${groups?'':heart(i)}</article>`
}).join('')+'</div>'}
function slideCount(index,total){
 const num=n=>String(n).padStart(2,'0')
 return `${num(index+1)} <b style="--pct:${100*(index+1)/total}%"></b> ${num(total)}`
}
function slideFooter(index,total,place,href,country="France"){
 return `<div class="foot"><a href="${href}">${icon('pin')}<span>${place}, ${country}</span> ${icon('up')}</a>
 <div class="count" aria-live="polite">${slideCount(index,total)}</div></div>`
}
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||$('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return
 const slider=$('.hero,.court-cover')
 if(!slider||slider.getBoundingClientRect().bottom<=0)return
 e.preventDefault()
 const d=e.key==='ArrowRight'?1:-1
 if($('.hero'))cycle(d)
 else stepCourt(d)
})
function cycle(d){
 slide=(slide+d+photos.length)%photos.length
 const old=$('.hero .bg'),img=new Image()
 img.className='bg slide'+slide
 img.alt=''
 img.src=photos[slide]+'.jpg'
 old.replaceWith(img)
 const link=$('.hero .foot a')
 link.href=slide?'#court/'+photos[slide]:'#collection/1'
 link.querySelector('span').textContent=(slide&&!canView(photos[slide])?'French Riviera':places[slide])+', France'
 updateBar($('.hero'),slide,photos.length)
}
let homeMap=false
function resultList(ids,onMap,previewOnly){
 if(!ids.length)return noResults
 if(onMap)return atlas(ids)
 if(!previewOnly)return grid(ids)
 const featured=[6,9,18,28]
 const ordered=[...ids.filter(i=>featured.includes(i)),...ids.filter(i=>!featured.includes(i))]
 return grid(ordered.slice(0,4))+(ids.length>4?`<a class="pill moreCourts" href="#courts">View all ${ids.length} courts ${icon('arrow')}</a>`:'')
}
function europeBlock(){
 return `<section class="europeBlock"><div class="label">${icon('map')} ${all.length} courts · ${new Set(all.map(countryOf)).size} countries</div>
 <h2>${state.paid?'Europe unlocked':'Unlock Europe'}</h2>
 <p>${state.paid?'Your Europe pass includes every court in the collection and future additions.':'Get the full guides for '+all.filter(i=>!isFree(i)).length+' premium courts, including access tips and booking links. One payment, lifetime access.'}</p>
 ${state.paid?'<a class="cta" href="#map/europe" onclick="resetMapChoices()">Explore Europe '+icon('arrow')+'</a>':unlock()}
 <small>${state.paid?'Demo pass':'No subscription'} · Court hire is separate</small></section>`
}
function selectedCourts(expanded=false){
 const free=all.filter(isFree)
 const premium=[13,27,6,9,18,28].filter(i=>!isFree(i))
 return `<section class="wrap selectedCourts" aria-labelledby="selectedTitle">${expanded?back:''}
 <div class="row"><h2 id="selectedTitle">Featured courts</h2>${expanded?'':'<a href="#featured" class="text">View all '+icon('arrow')+'</a>'}</div>
 ${expanded?grid([...free,...premium]):`<div class="courtGroups">
 <div><h3>Free <span>${free.length}</span></h3>${grid(free)}</div>
 <div><h3>Premium <span>${premium.length}</span></h3>${grid(premium.slice(0,2))}</div>
 </div>`}</section>`
}
function home(ids){
 const layout=journal?document.documentElement.dataset.layout:''
 const pass=layout&&!state.paid
 return `<section class="hero"><img class="bg slide${slide}" src="${photos[slide]}.jpg" alt=""><div class="copy"><a class="label worldLink" href="#map"><i></i>${travelEdition?'Europe · The first collection':'Europe live · 5 regions coming soon'}</a>
<h1>${travelEdition?'<strong>The world</strong> <strong>is your court</strong>':'<strong>The world</strong> <strong>is your</strong> <strong>court<span>.</span></strong>'}</h1>
${pass&&layout==='1'?unlock():''}
 <button class="cta exploreAction" onclick="document.getElementById('explore').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})">Explore courts ${icon('arrow')}</button>${pass&&layout==='3'?unlock():''}</div>
${slideFooter(slide,photos.length,(slide&&!canView(photos[slide])?'French Riviera':places[slide]),slide?'#court/'+photos[slide]:'#collection/1')}</section>
${pass&&layout==='2'?europeBlock():''}
${selectedCourts()}
<section class="wrap" id="explore">
 <div class="row"><h2>Explore courts</h2>
 <div class="viewMode" role="group" aria-label="Court view">${['Grid','Map'].map((name,k)=>`<button aria-pressed="${homeMap===!!k}" onclick="switchMode(${!!k})">${name}</button>`).join('')}</div></div>
 ${filters()}<div class="results">${resultList(ids,homeMap,true)}</div>
</section>
${pass&&layout==='2'?'':europeBlock()}
<div class="wrap worldHome">${regionPicker(true)}</div>
<section class="wrap">${row('<h2>Collections</h2>','<a class="text" href="#collections">View all '+icon('arrow')+'</a>')}${grid([0,1,2,3],true)}</section>`}
const regionBack='<a class="back" href="#map">'+icon('arrow')+' All regions</a>'
const back='<button class="back" onclick="goBack()">'+icon('arrow')+' Back</button>'
function goBack(){if(history.state?.inner)history.back();else location.hash='discover'}
const unlock=()=>'<button class="cta" onclick="purchase()">Unlock Europe · €9.50 '+icon('up')+'</button>'
function purchase(){
 if(!signedIn())return requestLogin()
 const dialog=$('dialog')
 dialog.innerHTML=`<button class="close" aria-label="Close" onclick="this.parentNode.close()">${icon('close')}</button><div class="label">Regional pass / 01</div><h2>Europe map</h2><p>One payment. Lifetime access to the European collection, including future additions.</p><p>Explore court locations, access notes and contacts. Court hire is separate.</p><h3>€9.50</h3><p>Demo only · ${accessSummary()} · No charge</p><button class="cta" onclick="state.paid=true;this.parentNode.close();persist()">Try full access ${icon('arrow')}</button>`
 dialog.showModal()
}
function lockedGuide(i){
 return `<section class="court-cover lockedCover">
 <img src="${imagePath(i,frame)}" alt="${courtTitle(i)}"><button class="viewPhoto" aria-label="View preview photo" onclick="lightbox(${i})"></button>
 <div class="row">${back}${heart(i)}</div>
 <div><div class="previewMeta"><div class="label">${badge(i)} ${guides[i].tags.join(' · ')}</div><div class="count" aria-live="polite">${slideCount(frame,photoCount(i))}</div></div>
 <h1>${courtTitle(i)}</h1></div></section>
 <section class="guideGate"><div><h3>Unlock this court</h3>
 <p>Get locations, photos and booking details for all ${all.filter(j=>!isFree(j)).length} premium courts in Europe.</p></div>
 <div>${unlock()}<small>Lifetime access · Court hire is separate</small></div></section>`
}
function detail(i){
 frame%=photoCount(i)
 if(!canView(i))return lockedGuide(i)

 let [name,city,surface,story,x,y,slug]=courts[i]
 return `<section class="court-cover">
 <img src="${imagePath(i,frame)}" alt="${name}"><button class="viewPhoto" aria-label="View full photo" onclick="lightbox(${i})"></button>
 <div class="row">${back}${heart(i)}</div>
 <div><div class="label">${badge(i)} ${surface} · Outdoor</div><h1>${name}</h1></div>
 ${slideFooter(frame,guides[i].count,city,'#map/'+i,countryOf(i))}
 </section><section class="wrap court-info"><div><small class="note">${isFree(i)?'Free guide':state.paid?'Guide unlocked':'Premium guide'} · Court hire is separate</small><p>${story}</p><div class="tags">${[...surfacesOf(i),"Outdoor",...guides[i].tags].map(t=>"<span>"+t+"</span>").join("")}</div>
 ${journal?chronicle(slug)+'</div>'+preview(i)+visit(i):'<hr><h3>Plan your visit</h3>'+visit(i)+'</div>'+preview(i)}</section>${nearby(i)}`
}
const empty='<p>No courts saved yet.</p><a class="cta" href="#courts" onclick="resetMapChoices()">Explore courts '+icon('arrow')+'</a>'
function render(){
 if(mapView){mapView.remove();mapView=null}
 let [p,n]=location.hash.slice(1).split('/'),i=Number(n);p=p||'discover';if(p==='passport')p='profile'
 const nav=['discover','map','profile'].map(k=>`<a href="#${k}" class="${p===k?'current':''}">${icon(k)}${k}</a>`).join('')
 document.body.className=p==='discover'||p==='court'?'front':''
 if(p==='map'&&courts[i]){
  if(canView(i)){fullMap(i);return}
  location.replace('#court/'+i)
  return
 }
 $('header').innerHTML=logo+'<div>'+nav+'</div>'+(journal&&p==='discover'&&!state.paid?'':(p==='profile'&&signedIn()?'<button class="pill" onclick="settings()">Settings</button>':state.paid?'<a class="cta" href="#profile">My pass</a>':unlock()))
 $('nav').innerHTML=nav
 const ids=all.filter(matches)
 let html
 if(p==='court'&&courts[i])html=detail(i)
 else if(p==='collection'&&collections[i])html=back+'<h2>'+collections[i][0]+'</h2>'+grid(collections[i][2])
 else if(p==='featured')html=selectedCourts(true)
 else if(p==='collections')html=back+'<h2>Collections</h2>'+grid(collections.map((_,j)=>j),true)
 else if(p==='map'&&n!=='europe'){
  const j=regions.findIndex(r=>r.toLowerCase().replace(' ','-')===n)
  html=j<0?regionPicker():destinationPage(j)
 }
 else if(p==='courts'||p==='map')html=(p==='map'?'<div class="europeHeading"><h2>Europe</h2>'+regionBack+'</div>':back+'<h2>Explore courts</h2>')+filters()+'<div class="results">'+resultList(ids,p==='map',false)+'</div>'
 else if(p==='passport'||p==='profile')html=profilePage()
 else html=home(ids)
 $('main').innerHTML=(p==='discover'||p==='court'||p==='profile'||p==='featured'?html:'<section class="wrap">'+html+'</section>')
 if($('.choices'))$('.choices input').value=query
 if($('.atlas'))initMap(ids,'atlas',sel)
 if($('.court-cover'))swipePhoto($('.court-cover'),i)
 if($('.court-cover')&&canView(i)){
  if($('.reviewText'))$('.reviewText').textContent=state.reviews?.[i]?.text||''
  initNearby()
  initMap([i],'preview',i)
 }
 const hero=$('.hero')
 if(hero)bindSwipe(hero,d=>{if(d)cycle(d)})
}
function closeMap(){
 if(history.state?.inner)history.back()
 else location.replace('#court/'+sel)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.full-map'))closeMap()
})
function initSelection(){
 const m=location.hash.match(/^#map\/(\d+)$/)
 if(m&&courts[+m[1]])sel=+m[1]
}
initSelection()
window.onhashchange=()=>{if(!history.state)history.replaceState({inner:true,fromCourt:!!$('.court-cover')},'');frame=history.state?.frame||0;initSelection();render();scrollTo(0,history.state?.offset||0)}
render()
