function safe(value){
 const el=document.createElement('span')
 el.textContent=value
 return el.innerHTML
}
function avatar(type){
 if(type==='initials'&&state.user?.name)return safe(state.user.name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase())
 if(type==='clay'||type==='sea')return '<img src="'+(type==='clay'?0:2)+'.jpg" alt="">'
 return icon('ball')
}
function profileDialog(content){
 const d=$('dialog')
 d.innerHTML='<button class="close" aria-label="Close" onclick="this.parentNode.close()">'+icon('close')+'</button>'+content
 d.showModal()
 return d
}
function editProfile(){
 const u=state.user||{}
 const d=profileDialog(`<h3>Edit profile</h3><form class="edit">
 <fieldset><legend>Avatar</legend>${['ball','initials','clay','sea'].map((a,i)=>`<label><input type="radio" name="avatar" value="${a}" aria-label="${a}" ${(u.avatar||'ball')===a?'checked':''}><span class="portrait">${i===1?'AB':avatar(a)}</span></label>`).join('')}</fieldset>
 <label>Display name<input name="display" placeholder="Your name" maxlength="35" autocomplete="nickname" required pattern=".*\\S.*"></label>
 <label>Home city<input name="city" maxlength="35" placeholder="Optional"></label>
 <label>Favourite surface<select name="surface"><option value="">No preference</option><option>Clay</option><option>Hard</option><option>Grass</option><option>Turf</option><option>Carpet</option><option>Quartz sand</option><option>Synthetic clay</option></select></label>
 <button class="cta">Save changes ${icon('arrow')}</button></form>`)
 const f=d.querySelector('form')
 f.elements.display.value=u.name||''
 f.elements.city.value=u.city||''
 f.elements.surface.value=u.surface||''
 f.onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(f)
  state.user={name:data.get('display').trim(),city:data.get('city').trim(),surface:data.get('surface'),avatar:data.get('avatar')}
  d.close();persist()
 }
}
function settings(){
 profileDialog(`<h3>Account settings</h3><p>Demo account · Your profile, reviews and saved courts are stored in this browser.</p>
 <button class="setting" onclick="this.closest('dialog').close();editProfile()">Edit profile ${icon('arrow')}</button>
 <button class="setting" onclick="this.closest('dialog').close();${state.paid?'resetPass()':'purchase()'}">${state.paid?'Reset demo pass':'Europe pass · €9.50'} ${icon('map')}</button>
 <a class="setting" href="./" onclick="this.closest('dialog').close()">${travelEdition?'Choose edition':'Choose typeface'} ${icon('arrow')}</a>
 <button class="setting" onclick="switchProfile(false)">Sign out ${icon('arrow')}</button>`)
}
function resetPass(){
 profileDialog('<h3>Reset demo pass?</h3><p>Your saved courts and reviews will stay here.</p><button class="pill" onclick="state.paid=false;this.closest(\'dialog\').close();persist()">Reset pass</button>')
}
function profilePage(){
 if(!signedIn())return '<section class="wrap">'+guestScreen()+'</section>'
 const u=state.user||{},reviews=Object.keys(state.reviews||{}).map(Number)
 const preferred=all.filter(i=>!u.surface||surfacesOf(i).includes(u.surface))
 const options=preferred.filter(i=>!state.played.includes(i))
 const picks=options.length?options:preferred
 const counts={saved:state.saved.length,played:state.played.length,reviews:reviews.length}
 const stats=Object.keys(counts).map(key=>({key,label:travelEdition&&key==='played'?'Visited':key[0].toUpperCase()+key.slice(1),value:counts[key]}))
 let content
 if(tab==='reviews'&&reviews.length)content=reviews.map(i=>{
  const r=state.reviews[i]
  return `<div class="myreview"><a href="#court/${i}"><img src="${i}.jpg" alt=""><div><strong>${courtTitle(i)}</strong><small>${'★'.repeat(r.stars)} · ${canView(i)?courts[i][1]:countryOf(i)}</small></div></a><button class="pill" onclick="review(${i})">Edit</button><p>${safe(r.text)}</p></div>`
 }).join('')
 else if(counts[tab])content=grid([...state[tab]].reverse())
 else{
  const prompt={saved:'Tap the heart to save a court for your next trip.',played:travelEdition?'Choose “Mark as visited” on a court page to add it to your passport.':'Open a court and choose “Mark as played” to add it to your passport.',reviews:'Leave a review on a court page. Only you can see it in this demo.'}
  content=`<p>${prompt[tab]}</p><h3>${tab==='reviews'&&counts.played?(travelEdition?'Courts you’ve visited':'Courts you’ve played'):u.surface?u.surface+' courts for you':'Start with the Riviera'}</h3>${grid((tab==='reviews'&&counts.played?state.played:picks).slice(0,3))}`
 }
 return `<section class="profileWrap">
 <div class="identity"><div class="portrait">${avatar(u.avatar)}</div>
 <div><div class="label">${travelEdition?'Traveller profile':'Player profile'} · Demo</div><h2>${safe(u.name||'My profile')}</h2>
 <small>${[safe(u.city||''),u.surface&&safe(u.surface)+' courts'].filter(Boolean).join(' · ')||(u.name?'Add your city and favourite surface':'Add your name, city and favourite surface')}</small></div>
 <button class="pill" onclick="editProfile()">${u.name?"Edit profile":"Set up profile"}</button></div>
 <div class="dashboard"><aside>
 <div class="book"><div class="row"><span class="label">Tennis passport</span>${icon('passport')}</div>
 <div class="figures">${stats.map(({label,value})=>'<div><b>'+value+'</b>'+label+'</div>').join('')}</div>
 <a href="#map" onclick="resetMapChoices()">Explore the map ${icon('up')}</a></div>
 ${myMaps()}
 </aside>
 <section class="library"><div class="switcher">${stats.map(({key:k,label,value})=>`<button aria-pressed="${tab===k}" onclick="tab='${k}';render()">${label} <span>${value}</span></button>`).join('')}</div>
 ${content}
 <a class="text source" href="#courts" onclick="resetMapChoices()">Browse all courts ${icon('arrow')}</a></section></div>
 <div class="accountBottom"><button class="text" onclick="settings()">Account settings</button><button class="pill" onclick="switchProfile(false)">Sign out</button></div>
 </section>`
}
function resetMapChoices(){query='';chosen=[]}
const regions=['Asia','Middle East','Americas','Africa','Oceania']
function regionPicker(compact=false){
 const names=['Europe',...regions]
 const places=[[53,25],[74,33],[62,42],[26,47],[51,57],[88,76]]
 const destinations=names.map((name,i)=>i===0?'href="#map/europe" onclick="resetMapChoices()"':`href="#map/${name.toLowerCase().replace(' ','-')}"`)
 const pins=names.map((name,i)=>`<a ${destinations[i]} aria-label="Explore ${name}" style="left:${places[i][0]}%;top:${places[i][1]}%">0${i+1}</a>`).join('')

 const links=names.map((name,i)=>`<a ${destinations[i]}>
  <img loading="lazy" decoding="async" src="regions/${regionPhotos[i]}" alt="">
  <small class="status">${i===0?'Open now':state.interests?.includes(name)?'Soon · Saved':'Soon'}</small>
  <span>${name} ${icon('up')}</span>
 </a>`).join('')
 return `<section class="world">
 ${compact?'':'<div class="worldCover"><h2>World map</h2><p>Choose a region to explore.</p><div class="globe">'+pins+'</div></div>'}
 <div class="row"><h2>Regions</h2>${compact?'<a class="text" href="#map">World map '+icon('arrow')+'</a>':''}</div>

 <div class="destinations">${links}</div></section>`
}
function destinationPage(j){
 const name=regions[j],saved=state.interests?.includes(name)
 const descriptions=[
 'From Bali’s tropical coast to the mountains of Japan, we’re scouting courts across Asia.',
 'We’re exploring floodlit city courts and quiet desert resorts across the Middle East.',
 'From the Pacific coast to Rio’s hillsides, we’re looking for memorable places to play across the Americas.',
 'We’re scouting courts from Morocco’s palm gardens to the coast of South Africa.',
 'We’re exploring seaside clubs and city courts across Australia and New Zealand.'
 ]
 return `<section class="destinationPage">
 <div class="regionHero"><img src="regions/${regionPhotos[j+1]}" alt="" fetchpriority="high">
 ${regionBack}
 <div><span class="label">Coming soon</span><h2>${name}</h2></div></div>
 <div class="regionOffer"><div><p>${descriptions[j]}</p>
 <small>${saved?'Saved in My maps · No emails sent':'Save this region to My maps in your profile.'}</small></div>
 <button class="cta" aria-pressed="${!!saved}" onclick="saveRegion(${j})">${saved?'✓ Saved · Remove':'Save interest '+icon('arrow')}</button></div>
 <a class="liveEurope" href="#map/europe" onclick="resetMapChoices()"><img src="regions/${regionPhotos[0]}" alt=""><span><small>Open now · ${all.length} courts</small>Explore Europe</span>${icon('up')}</a>
 </section>`
}
const regionPhotos=['1533105079780-92b9be482077.jpg', '1537996194471-e657df975ab4.jpg', '1512453979798-5ea266f8880c.jpg', '1483729558449-99ef09a8c325.jpg', '1516026672322-bc52d61a55d5.jpg', '1506973035872-a4ec16b8e8d9.jpg']
function myMaps(){
 return `<section class="region" aria-label="My maps">
 <div class="row"><h3>My maps</h3><a href="#map" class="text">World map ${icon('arrow')}</a></div>
 ${europePass()}
 ${state.paid?'':'<a class="text freeMapLink" href="#map/europe" onclick="resetMapChoices()">Explore free courts '+icon('arrow')+'</a>'}
 <div class="label comingLabel">Coming soon</div>
 <div class="futureMaps">${regions.map((name,j)=>`<button onclick="regionInfo(${j})"><img src="regions/${regionPhotos[j+1]}" alt="" loading="lazy"><strong>${name}</strong><small>${state.interests?.includes(name)?'✓ Saved':'Save interest'}</small></button>`).join('')}</div>
 </section>`
}
function regionInfo(j){
 const r=regions[j],saved=state.interests?.includes(r)
 profileDialog(`<div class="label">Coming soon</div><h2>${r}</h2><p>${saved?'This region is saved in your profile.':'Save your interest in the '+r+' map in your profile.'}</p><p><small>Demo only. No emails will be sent.</small></p><button class="cta" onclick="this.closest('dialog').close();saveRegion(${j})">${saved?'Remove interest':'Save interest'} ${icon('arrow')}</button>`)
}
function saveRegion(j){
 if(!signedIn())return requestLogin()
 const a=state.interests??=[],r=regions[j]
 if(a.includes(r))a.splice(a.indexOf(r),1)
 else a.push(r)
 persist()
}
