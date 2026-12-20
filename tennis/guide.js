const guides=[
 {point:[43.221,6.661],count:6,tags:['Beach Club','Resort','Scenic'],url:'https://www.epi1959.com/contact/',info:'The club dates back to 1959. Ask about visitor access and court hire before heading to Pampelonne beach.',email:'contact@epi1959.com'},
 {point:[43.677,7.33144],count:7,tags:['Sea View','Resort'],url:'https://www.fourseasons.com/capferrat/experiences/land-pursuits/tennis-court/',info:'The hotel opened in 1908. Its concierge can arrange court hire or coaching. Private lessons start at €170 for one hour. Ask separately for the court rental rate.'},
 {point:[43.72125,7.37786],count:3,tags:['Sea View','Resort','Scenic'],url:'https://www.capestel.com/en/spa-hotel-eze.html',info:'Once a private estate between Nice and Monaco, Cap Estel sits on its own peninsula. Check with the hotel about court fees and access for non-residents.',email:'contact@capestel.com'},
 {point:[43.61984,7.06121],count:3,tags:['Academy'],url:'https://www.mouratoglou.com/lacademie-mouratoglou/contact-infos-pratiques/',info:'Founded near Paris in 1996, the academy now trains players in Biot. Contact the team for training dates, independent court access and rates.'}
]
let mapView, query='',chosen=[],frame=0
// Preview pairs omit photos with conspicuous venue names or branding.
const previewPairs={7:[0,2],8:[0,2],10:[0,2],13:[0,2],16:[0,1],17:[1,2],18:[0,2],21:[0,2],23:[0,2],26:[0,2],32:[0,2]}
const photoCount=i=>canView(i)?guides[i].count:2
function imagePath(i,n){
 const index=canView(i)?n:(previewPairs[i]||[0,1])[n%2]
 return i+(index?'-'+index:'')+'.jpg'
}
function galleryBar(i){
 const count=photoCount(i)
 return `<div class="galleryBar"><button aria-label="Previous photo" onclick="photoStep(${i},-1)">${icon('arrow')}</button><button onclick="lightbox(${i})" aria-label="All photos"><span class="counter">${frame+1} / ${count}</span> ${icon('up')}</button><button aria-label="Next photo" onclick="photoStep(${i},1)">${icon('arrow')}</button><div class="mobileCount count" aria-live="polite">${slideCount(frame,count)}</div></div>`
}
function stepCourt(d){photoStep(Number(location.hash.split('/')[1]),d)}
function photoStep(i,d){
 if(!d)return
 const total=photoCount(i)
 frame=(frame+d+total)%total
 document.querySelectorAll('.court-cover,.lightbox[open]').forEach(el=>{
  el.showFrame()
  updateBar(el,frame,total)
  el.querySelectorAll('.counter').forEach(node=>node.textContent=(frame+1)+' / '+total)
 })
}
function swipePhoto(el,i){
 const cover=el.querySelector('img'),total=photoCount(i)
 const slides=Array.from({length:total},(_,n)=>{
  if(n===frame)return cover
  const img=new Image()
  img.alt=''
  img.src=imagePath(i,n)
  cover.after(img)
  return img
 })
 el.showFrame=()=>{
  slides.forEach((img,n)=>{
   img.hidden=n!==frame
   img.alt=n===frame?courtTitle(i):''
  })
 }
 el.showFrame()
 bindSwipe(el,d=>photoStep(i,d))
}
function bindSwipe(el,step){
 let start,dragged=false
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  dragged=false
  start=null
  if(e.target.closest('a,button:not(.viewPhoto)'))return
  start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
 }
 el.onpointermove=e=>{
  if(start?.id!==e.pointerId)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  if(!dragged){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return
   if(Math.abs(dx)<Math.abs(dy)){start=null;return}
   el.setPointerCapture(e.pointerId)
   dragged=true
  }
 }
 el.onpointerup=e=>{
  if(start?.id!==e.pointerId)return
  const dx=e.clientX-start.x
  const commit=Math.abs(dx)>Math.min(100,el.clientWidth*.2)||(Math.abs(dx)>25&&e.timeStamp-start.time<210)
  start=null
  if(dragged)step(commit?Math.sign(-dx):0)
 }
 el.onpointercancel=()=>{start=null;dragged=false}
 el.addEventListener('click',e=>{
  if(dragged&&e.detail&&!e.target.closest('a,button:not(.viewPhoto)')){e.preventDefault();e.stopPropagation()}
  dragged=false
 },true)
}
function lightbox(i){
 if($('.lightbox[open]'))return
 const d=document.createElement('dialog')
 d.className='lightbox'
 d.innerHTML=`<button class="dismiss" onclick="this.parentNode.close()">${icon('close')} Close</button><img src="${imagePath(i,frame)}" alt="${courtTitle(i)}">${galleryBar(i)}`
 document.body.append(d)
 d.onclose=()=>d.remove()
 d.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))photoStep(i,e.key==='ArrowRight'?1:-1)}
 swipePhoto(d,i)
 d.showModal()
}
function nearby(i){
 const dist=j=>L.latLng(guides[i].point).distanceTo(guides[j].point)
 const ids=all.filter(j=>j!==i).sort((a,b)=>dist(a)-dist(b)).slice(0,3)
 return `<section class="wrap nearby" aria-labelledby="nearTitle">
 <div class="row"><h2 id="nearTitle">Nearby courts</h2>
 <button class="nearCount" aria-label="Next nearby court"><span class="count" aria-live="polite">${slideCount(0,ids.length)}</span></button></div>
 ${grid(ids)}
 </section>`
}
function initNearby(){
 const track=$('.nearby .grid')
 const counter=$('.nearCount')
 let active=0
 const cards=Array.from(track.children)
 track.tabIndex=0
 track.setAttribute('role','region')
 track.setAttribute('aria-label','Nearby courts')
 const left=n=>Math.max(0,Math.min(track.scrollWidth-track.clientWidth,cards[n].offsetLeft+(cards[n].offsetWidth-track.clientWidth)/2))
 function activate(n){
  if(active===n)return
  active=n
  updateBar(counter,n,cards.length)
 }
 function jump(n,smooth=true){
  track.scrollTo({left:left(n),behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
  activate(n)
 }
 const current=()=>cards.reduce((best,c,n)=>Math.abs(left(n)-track.scrollLeft)<Math.abs(left(best)-track.scrollLeft)?n:best,0)
 counter.onclick=()=>jump((current()+1)%cards.length)
 track.onscroll=()=>activate(current())
 track.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  e.stopPropagation()
  jump(Math.min(cards.length-1,Math.max(0,current()+(e.key==='ArrowRight'?1:-1))))
 }
 track.addEventListener('click',()=>history.replaceState({...history.state,near:current(),offset:scrollY,frame},''),true)
 if(cards[history.state?.near])jump(history.state.near,false)
}
const venues={
 "epi-baie-de-pampelonne": {
  "site": "https://www.epi1959.com",
  "contact": "mailto:contact@epi1959.com"
 },
 "grand-hotel-du-cap-ferrat-a-four-seasons": {
  "site": "https://www.fourseasons.com/capferrat/experiences/land-pursuits/tennis-court/",
  "contact": "tel:+33493765050"
 },
 "hotel-cap-estel": {
  "site": "https://www.capestel.com/en/",
  "contact": "mailto:contact@capestel.com"
 },
 "mouratoglou-tennis-academy": {
  "site": "https://www.mouratoglou.com/en/",
  "contact": "mailto:countryclub@mouratoglou.com"
 },
 "aquila-rithymna-beach": {
  "site": "https://rithymnabeach.com/",
  "contact": "tel:+302831200200"
 },
 "royal-mare-luxury-thalasso-resort": {
  "site": "https://www.mitsis.com/en/hotels/royal-mare",
  "contact": "tel:+302111981600"
 },
 "lyttos-beach": {
  "site": "https://www.lyttosbeach.gr",
  "contact": "mailto:contact@lyttosbeach.gr"
 },
 "robinson-club-kyllini-beach-resort": {
  "site": "https://www.robinson.com/en/en/resort-holiday/greece/kyllini-beach/club-details/",
  "contact": "mailto:kyllinibeach@robinson.com"
 },
 "sani-resort": {
  "site": "https://sani-resort.com",
  "contact": "mailto:infosani@saniresort.gr"
 },
 "mallorca-country-club": {
  "site": "https://mallorcacountryclub.es",
  "contact": "mailto:info@mallorcacountryclub.es"
 },
 "hofsaess-tennis": {
  "site": "https://www.hofsaesstennis.com/contact/",
  "contact": "tel:+34609592908"
 },
 "valentin-reina-paguera-hotel-jonathan-markson-tennis": {
  "site": "https://www.valentinhotels.com/es/destinos-hoteles/valentin-reina-paguera/hotel/",
  "contact": "mailto:comercial@valentinhotels.com"
 },
 "don-carlos-resort-spa-marbella": {
  "site": "https://doncarlosresort.com",
  "contact": "mailto:booking@doncarlosresort.com"
 },
 "la-residencia-a-belmond-hotel": {
  "site": "https://www.belmond.com/en/hotels/europe/spain/la-residencia-mallorca",
  "contact": "tel:+34971639011"
 },
 "puente-romano-beach-resort": {
  "site": "https://www.puenteromano.com/things-to-do/tennis-padel/",
  "contact": "https://www.puenteromano.com/contact/"
 },
 "alghero-resort-hotel": {
  "site": "https://www.algheroresort.it/",
  "contact": "mailto:info@algheroresort.it"
 },
 "tirreno-resort": {
  "site": "https://www.tirrenoresort.it",
  "contact": "mailto:booking@tirrenoresort.it"
 },
 "tenuta-delle-ripalte": {
  "site": "https://www.tenutadelleripalte.it",
  "contact": "mailto:info@tenutadelleripalte.it"
 },
 "club-hotel-olivi": {
  "site": "https://www.clubhotelolivi.it",
  "contact": "mailto:info@clubhotelolivi.it"
 },
 "poiano-resort": {
  "site": "https://www.poiano.com",
  "contact": "tel:+390457200100"
 },
 "solaro-sporting": {
  "site": "https://www.solarosporting.it/it/contatta-solaro-sporting-sanremo.php",
  "contact": "tel:+390184665155"
 },
 "sun-gardens-dubrovnik-sunball-tennis": {
  "site": "https://www.dubrovniksungardens.com/",
  "contact": "tel:+38520361500"
 },
 "aldiana-club-ampflwang": {
  "site": "https://www.aldiana.com/clubs/ampflwang",
  "contact": "mailto:onlinebuchung@aldiana.com"
 },
 "bachmanngut-wolfgangsee": {
  "site": "https://www.bachmanngut.at",
  "contact": "tel:+43613822770"
 },
 "algarve-tennis-and-fitness": {
  "site": "https://www.algarvetennisandfitness.com",
  "contact": "mailto:sports@algarvetennisandfitness.com"
 },
 "pestana-alvor-praia-premium-beach-and-golf-resort": {
  "site": "https://www.pestana.com/en/hotel/pestana-alvor-praia",
  "contact": "mailto:fo.alvorpraia@pestana.com"
 },
 "pestana-dom-joao-ii-resort-beach-golf-resort": {
  "site": "https://www.pestana.com/en/hotel/pestana-dom-joao",
  "contact": "mailto:fo.djoaoii@pestana.com"
 },
 "verdura-resort": {
  "site": "https://www.roccofortehotels.com/hotels-and-resorts/verdura-resort/",
  "contact": "mailto:concierge.verdura@roccofortehotels.com"
 },
 "umag-tennis-academy": {
  "site": "https://www.plavalaguna.com/explore/umag-tennis-academy/",
  "contact": "mailto:info@umagtennisacademy.com"
 },
 "quinta-do-lago": {
  "site": "https://www.quintadolago.com/en/sports-wellness/tennis-padel/",
  "contact": "mailto:the-campus@quintadolago.com"
 },
 "vale-do-lobo-resort": {
  "site": "https://www.valedolobo.com/en/activities/tennis-padel/",
  "contact": "mailto:tennis@vdl.pt",
  "booking": "https://www.tietennis.com/ValedoLoboResort"
 },
 "hotel-adriatic": {
  "site": "https://ilirijabiograd.com/hotel-adriatic",
  "contact": "tel:+38523386155"
 },
 "la-manga-club-sport-and-leisure": {
  "site": "https://www.lmctennis.com",
  "contact": "mailto:info@lmctennis.com"
 },
 "hotel-du-cap-eden-roc": {
  "site": "https://www.oetkerhotels.com/hotels/hotel-du-cap-eden-roc/contact/",
  "contact": "mailto:reservations.hdcer@oetkerhotels.com"
 }
}
function visit(i){
 if(!canView(i))return unlock()
 const g=guides[i],r=state.reviews?.[i],played=state.played.includes(i)
 const [name,city]=courts[i]
 const {site,booking,contact}=venues[courts[i][6]]
 const route='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([name,city,countryOf(i)].join(', '))
 const action=(url,label,hint)=>`<a href="${url}" ${url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}><span>${label}<small>${hint}</small></span>${icon('up')}</a>`
 const hint=contact.startsWith('https:')?'Contact page':contact.split(':')[1]
 const actions=`<p>${g.info||'Check visitor access, court fees and availability with the venue before you go.'}</p>
 <div class="visitActions">
 ${booking?'<a class="cta" target="_blank" rel="noopener noreferrer" href="'+booking+'">Book a court '+icon('up')+'</a>':''}
 ${action(site,'Official website',new URL(site).hostname.replace(/^www[.]/,''))}
 ${action(route,'Get directions','Google Maps')}
 ${action(contact,'Contact',hint)}
 </div>`
 return (journal?courtLinks(site,contact,route,booking):actions)+`<section class="playedPanel ${played?'stamped':''}" aria-label="Tennis passport">
 <div class="passportCopy">
 <div class="label">Tennis passport</div>
 <h3 aria-live="polite">${played?'Court added':travelEdition?'Visited this court?':'Played here?'}</h3>
 ${played?`<div class="playedActions"><button onclick="review(${i})">${r?'Edit review · '+r.stars+'/5':'Rate this court'} ${icon('up')}</button><button onclick="toggle(${i},'played')">Undo</button></div>`:`<button class="playedToggle" onclick="toggle(${i},'played')">${travelEdition?'Mark as visited':'Mark as played'} ${icon('arrow')}</button>`}
 </div>
 <svg class="passportStamp" viewBox="0 0 124 124" aria-hidden="true">
 <defs><path id="stampCity" d="M17 62a45 45 0 0 1 90 0"/><path id="stampCountry" d="M9 62a53 53 0 0 0 106 0"/></defs>
 <circle cx="62" cy="62" r="60" stroke-width="2.4"/><circle cx="62" cy="62" r="56.5" stroke-width=".8"/><circle cx="62" cy="62" r="39"/>
 <text><textPath href="#stampCity" startOffset="50%" font-size="${Math.min(11,104/city.length)}">${city.toUpperCase()}</textPath></text>
 <text><textPath href="#stampCountry" startOffset="50%" font-size="10">${countryOf(i).toUpperCase()}</textPath></text>
 <g fill="currentColor" stroke="none"><circle cx="14" cy="62" r="2.5"/><circle cx="110" cy="62" r="2.5"/></g>
 <g transform="rotate(32 62 62)" stroke-width="2.7">
 <circle cx="62" cy="62" r="27"/><path d="M47 40Q72 62 47 84M77 40Q52 62 77 84"/></g>
 ${played?'<circle cx="97" cy="96" r="17" fill="var(--lime)"/><path d="M89 96l6 6 10-12" stroke-width="3"/>':''}
 </svg>
 ${played&&r?.text?'<p class="reviewText"></p>':''}
 </section>`
}
function review(i){
 if(!signedIn())return requestLogin()
 const r=state.reviews?.[i],d=document.createElement('dialog')
 d.className='reviewSheet'
 d.setAttribute('aria-labelledby','reviewTitle')
 d.innerHTML=`<button class="close" aria-label="Close review" onclick="this.parentNode.close()">${icon('close')}</button>
 <div class="label">Tennis passport</div><h3 id="reviewTitle">${courts[i][0]}</h3>
 <form><fieldset><legend>How was your game?</legend><div class="reviewStars">
 ${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}" aria-label="${n} out of 5" required><span aria-hidden="true">★</span></label>`).join('')}
 </div></fieldset><label>Review (optional)<textarea name="note" rows="3" maxlength="800" placeholder="How was the court?"></textarea></label>
 <small>Saved on this device only</small><button class="cta" disabled>Save review</button></form>`
 document.body.append(d)
 const f=d.querySelector('form')
 function paint(){
  const score=Number(f.rating.value)
  f.querySelectorAll('.reviewStars label').forEach((el,n)=>el.classList.toggle('rated',n<score))
  f.querySelector('.cta').disabled=!score
 }
 if(r)f.rating.value=String(r.stars)
 f.elements.note.value=r?.text||''
 f.onchange=paint
 paint()
 f.onsubmit=e=>{
  e.preventDefault()
  state.reviews??={}
  state.reviews[i]={stars:Number(f.rating.value),text:f.elements.note.value.trim()}
  d.close()
  persist()
 }
 d.onclose=()=>d.remove()
 d.showModal()
}
const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function filterGroups(){
 const settings=['Scenic','Sea View','Lakeside']
 return [
  ['Guide access',['Free','Premium'],i=>[isFree(i)?'Free':'Premium']],
  ['Country',[...new Set(all.map(countryOf))].sort(),i=>[countryOf(i)]],
  ['Court surface',[...new Set(all.flatMap(surfacesOf))].sort(),surfacesOf],
  ['Venue type',[...new Set(guides.flatMap(g=>g.tags))].filter(t=>!settings.includes(t)),i=>guides[i].tags],
  ['Surroundings',settings,i=>guides[i].tags],
  ['My courts',['Saved'],i=>state.saved.includes(i)?['Saved']:[]]
 ]
}
function matches(i){
 return norm(canView(i)?courts[i][0]+' '+courts[i][1]+' '+countryOf(i):courtTitle(i)).includes(norm(query.trim())) &&
  chosen.every(group=>group.some(option=>option.test(i)))
}
function resetChoices(){resetMapChoices();render()}
function openFilters(){
 const sheet=document.createElement('dialog')
 sheet.className='filterSheet'
 sheet.setAttribute('aria-label','Filters')
 sheet.innerHTML=`<div class="row"><strong>Filters</strong><button class="clear">Clear all</button><button autofocus aria-label="Close filters">${icon('close')}</button></div>
 <div class="fields"></div><button class="cta">Show results</button>`
 const clear=sheet.querySelector('.clear')
 const draft=new Set(chosen.flat().map(o=>o.label))
 const groups=filterGroups().map(([name,values,get])=>{
  const box=document.createElement('fieldset')
  box.innerHTML='<legend>'+name+'</legend>'
  sheet.querySelector('.fields').append(box)
  return values.map(label=>{
   const button=document.createElement('button')
   button.className='pill'
   button.textContent=label
   button.onclick=()=>{
    if(draft.has(label))draft.delete(label)
    else draft.add(label)
    update()
   }
   box.append(button)
   return {label,button,test:i=>get(i).includes(label)}
  })
 })
 function update(){
  clear.disabled=!draft.size
  groups.flat().forEach(o=>o.button.setAttribute('aria-pressed',draft.has(o.label)))
 }
 clear.onclick=()=>{draft.clear();update()}
 sheet.querySelector('[aria-label="Close filters"]').onclick=()=>closeSheet(sheet)
 sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect()
  if(e.target===sheet&&(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right))closeSheet(sheet)
 }
 sheet.oncancel=e=>{e.preventDefault();closeSheet(sheet)}
 sheet.onclose=()=>sheet.remove()
 sheet.querySelector('.cta').onclick=()=>{
  chosen=groups.map(group=>group.filter(o=>draft.has(o.label)).map(({label,test})=>({label,test}))).filter(g=>g.length)
  closeSheet(sheet)
  render()
 }
 update()
 document.body.append(sheet)
 sheet.showModal()
}
function filters(){
 const count=chosen.flat().length
 const trigger=`<button class="filterTrigger" aria-label="Filters, ${count} selected" aria-haspopup="dialog" onclick="openFilters()"><svg viewBox="0 0 24 24"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>${count?'<b>'+count+'</b>':''}</button>`
 return `<div class="choices"><input type="search" aria-label="Search courts" placeholder="Court, city or country" oninput="search(this)">${trigger}</div>`
}
function search(input){
 query=input.value
 const ids=all.filter(matches),homeView=!!$('#explore'),onMap=homeView?homeMap:location.hash==='#map/europe'
 if(mapView){mapView.remove();mapView=null}
 $('.results').innerHTML=resultList(ids,onMap,homeView)
 if(onMap&&ids.length)initMap(ids,'atlas',sel)
}
const noResults='<p>No courts match your filters.</p><button class="pill" onclick="resetChoices()">Clear filters</button>'
function mapNumbers(ids){
 const ordered=ids.filter(isFree).concat(ids.filter(i=>!isFree(i)&&canView(i)))
 return new Map(ordered.map((id,n)=>[id,String(n+1).padStart(2,'0')]))
}
function europePass(matches=null){
 const title=state.paid?'Europe unlocked':'Unlock '+all.filter(i=>!isFree(i)).length+' premium courts'
 const description=matches===null?'Full maps, booking details and contacts across Europe.':matches+' matching '+(matches===1?'court is':'courts are')+' included in the Europe pass.'
 return `<div class="passContainer"><section class="mapGate">
 <img src="33-2.jpg" alt="" loading="lazy">
 <div class="passPitch"><span class="label">${icon('map')} Europe pass</span>
 <h3>${title}</h3><p>${description}</p></div>
 <div class="passBuy">${state.paid?'<a class="cta" href="#map/europe" onclick="resetMapChoices()">Open map '+icon('up')+'</a>':unlock()}
 <small>${state.paid?all.length+' courts · Lifetime access':'One payment · Lifetime access'}</small></div></section></div>`
}
function atlas(results){
 if(!results.length)return noResults
 const ids=results.filter(canView)
 const europe=location.hash==='#map/europe'
 const numbers=mapNumbers(ids)
 const hidden=results.length-ids.length
 const notice=hidden?europePass(results.length===all.length?null:hidden):''
 const free=results.filter(isFree),premium=results.filter(i=>!isFree(i))
 const group=(title,list)=>list.length?`<section class="atlasGroup"><h3>${title}<span>${list.length}</span></h3>${grid(list,false,numbers)}</section>`:''
 const extra=europe?group('Premium',premium):''
 if(!ids.length)return notice+extra
 if(!ids.includes(sel))sel=ids[0]
 return `<div class="atlas${europe?' europeAtlas':''}"><div class="mapbox"><div id="geo"></div><a class="expand" href="#map/${sel}" aria-label="Full screen map">Full screen ${icon('up')}</a></div><div class="selected">${europe?group('Free',free):grid([sel])}</div></div><small class="atlasNote">Approximate locations · Europe</small>${notice}${extra}`
}
function fullMap(i){
 document.body.className='mapping'
 $('main').innerHTML=`<section class="full-map" aria-label="Europe map"><div id="geo"></div><button class="dismiss" onclick="closeMap()">${icon('close')} Close</button><div class="locator"></div></section>`
 initMap(all,'full',i)
 $('.dismiss').focus({preventScroll:true})
}
function initMap(ids,mode,initial){
 ids=ids.filter(canView)
 if(!ids.length)return
 if(!ids.includes(initial))initial=ids[0]
 const mini=mode==='preview',full=mode==='full'
 const inlineTouch=mode==='atlas'&&matchMedia('(pointer:coarse), (max-width:760px)').matches
 const interactive=!mini&&!inlineTouch
 const map=mapView=L.map('geo',{zoomControl:false,attributionControl:false,dragging:interactive,touchZoom:interactive,doubleClickZoom:interactive,keyboard:interactive,scrollWheelZoom:full,boxZoom:interactive,tapHold:interactive,minZoom:2,maxZoom:15})
 L.control.attribution({prefix:false}).addTo(map)
 if(inlineTouch){map.getContainer().classList.add('scrollMap');map.on('click',()=>$('.expand')?.click())}
 if(interactive)L.control.zoom({position:full?'topleft':'topright'}).addTo(map)
 const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
 let loaded=false
 layer.on('tileload',()=>loaded=true)
 layer.on('tileerror',()=>{if(!loaded&&map===mapView)$('#geo').classList.add('offline')})
 layer.on('tileload',()=>{if(map===mapView)$('#geo').classList.remove('offline')})
 const numbers=mapNumbers(mini||full?all:ids)
 const marks={}
 function choose(i){
  if(!mini)sel=i
  ids.forEach(j=>{
   marks[j].setIcon(L.divIcon({className:'place'+(i===j?' chosen':''),html:numbers.get(j),iconSize:[35,35]})).setZIndexOffset(i===j?100:0)
  })
  if(full){
   $('.locator').innerHTML=`<a href="#court/${i}"><img src="${i}.jpg" alt=""><div><strong>${courts[i][0]}</strong><small>${courts[i][1]} · Approximate location</small></div>${icon('up')}</a>`
   if(i===initial&&history.state?.fromCourt)$('.locator a').onclick=e=>{e.preventDefault();closeMap()}
   map.panTo(guides[i].point)
  }else if(!mini){
   if($('.europeAtlas')){
    document.querySelectorAll('.atlasGroup article[data-court]').forEach(card=>card.classList.toggle('onMap',Number(card.dataset.court)===i))
   }else $('.selected').innerHTML=grid([i])
   $('.expand').href='#map/'+i
  }
 }
 ids.forEach(j=>marks[j]=L.marker(guides[j].point,{title:courtTitle(j),keyboard:!mini,interactive:!mini,icon:L.divIcon({className:'place'})}).addTo(map).on('click',()=>choose(j)))
 if(full||mini||ids.length===1)map.setView(guides[initial].point,mini?11:12)
 else map.fitBounds(ids.map(i=>guides[i].point),{padding:[44,45],maxZoom:12})
 choose(initial)
 if(!mini){
  let clusters=[]
  function regroup(){
   clusters.forEach(marker=>marker.remove())
   clusters=[]
   const remaining=new Set(ids)
   for(const j of ids){
    if(!remaining.has(j))continue
    const group=[...remaining].filter(k=>map.latLngToLayerPoint(guides[j].point).distanceTo(map.latLngToLayerPoint(guides[k].point))<40)
    for(const k of group){
     remaining.delete(k)
     if(group.length>1)marks[k].remove()
     else if(!map.hasLayer(marks[k]))marks[k].addTo(map)
    }
    if(group.length>1){
     const bounds=L.latLngBounds(group.map(k=>guides[k].point))
     clusters.push(L.marker(bounds.getCenter(),{title:'Zoom to '+group.length+' courts',icon:L.divIcon({className:'place cluster',html:'+'+group.length,iconSize:[38,38]})}).addTo(map).on('click',()=>map.fitBounds(bounds,{padding:[55,60],maxZoom:13})))
    }
   }
  }
  map.on('zoomend',regroup)
  regroup()
 }
}
