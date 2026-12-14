const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
const smooth='cubic-bezier(.22,.75,.22,1)'
const revealEase='cubic-bezier(.25,.4,.25,1)'
function play(node,frames,duration,delay=0,easing=smooth){
 if(!node||!motionOK()||!node.animate)return
 return node.animate(frames,{duration,delay,easing,fill:'backwards'})
}
function rise(node,delay=0){
 return play(node,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],900,delay,revealEase)
}
function intro(){
 const hero=$('.hero')
 if(!hero)return
 play(hero.querySelector('.bg'),[{scale:1.025},{scale:1}],800)
 hero.querySelectorAll('h1 strong,.cta').forEach((el,i)=>rise(el,i*55))
}
const seenCards=new Set()
let observer
function revealCards(enter=false){
 observer?.disconnect()
 if(!motionOK()||!window.IntersectionObserver)return
 const home=!!$('.hero')
 const page=home?'#discover':location.hash
 const selectors=[
  'section.wrap>.row','.courtGroups h3','article','.choices','.europeBlock',
  '.worldCover h2','.worldCover p','.world>.row','.globe','.destinations>a','.regionOffer',
  '.wrap>h2','.mapGate','.full-map .locator',
  '.court-info>div:first-child','.court-info>.preview','.nearby>h2',
  '.identity','.book','.dashboard .region>.row','.guest','.switcher','.library>p',
  '.library>h3','.myreview','.accountBottom'
 ]
 const nodes=[...$('main').querySelectorAll(selectors.join(','))]
 const margin=Math.round(innerHeight*.15)
 function reveal(entries){
  if(active!==observer)return
  let order=0
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const node=entry.target
   if(!pending.delete(node))continue
   watch.unobserve(node)
   if(!pending.size)window.removeEventListener("scroll",checkScroll)
   node.classList.remove('waitingReveal')
   seenCards.add(node.dataset.revealKey)
   if(entry.boundingClientRect.bottom<=0)continue
   rise(node,Math.min(order++,3)*75)
  }
 }
 const watch=new IntersectionObserver(reveal,{rootMargin:'0px 0px -'+margin+'px 0px'})
 const pending=new Set()
 function checkScroll(){
  const entries=[]
  for(const node of pending){
   if(!node.isConnected){pending.delete(node);continue}
   const rect=node.getBoundingClientRect()
   if(rect.top<innerHeight*.85)entries.push({target:node,boundingClientRect:rect,isIntersecting:true})
  }
  reveal(entries)
 }

 observer={disconnect(){watch.disconnect();window.removeEventListener("scroll",checkScroll)}}
 const active=observer
 const initial=[]
 const indexes=new Map()
 for(const node of nodes){
  const section=node.closest('main>section,main>.worldHome')
  const group=section?Array.prototype.indexOf.call(section.parentNode.children,section):0
  const i=indexes.get(group)||0
  indexes.set(group,i+1)
  const key=page+':'+group+':'+i
  node.dataset.revealKey=key
  if(seenCards.has(key))continue
  const rect=node.getBoundingClientRect()
  if(rect.top<innerHeight-margin){
   if(enter&&!home&&rect.bottom>0){
    pending.add(node)
    initial.push({target:node,boundingClientRect:rect,isIntersecting:true})
   }else seenCards.add(key)
   continue
  }
  node.classList.add('waitingReveal')
  pending.add(node)
  watch.observe(node)
 }
 reveal(initial)
 if(pending.size)window.addEventListener("scroll",checkScroll,{passive:true})
}
document.addEventListener('focusin',e=>e.target.closest('.waitingReveal')?.classList.remove('waitingReveal'))
function switchMode(map){
 if(map===homeMap)return
 homeMap=map
 const buttons=document.querySelectorAll('.viewMode button')
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',map===!!i))
 search($('.choices input'))
}
function updateBar(el,n,total){
 const b=el.querySelector('.count b')
 if(!b)return
 const from=getComputedStyle(b).getPropertyValue('--pct')
 el.querySelector('.count').innerHTML=slideCount(n,total)
 const next=el.querySelector('.count b')
 if(motionOK()&&next.animate)next.animate([{'--pct':from},{'--pct':(n+1)*100/total+'%'}],{duration:320,easing:smooth})
}
function closeSheet(sheet){
 const a=play(sheet,[{opacity:1,translate:'0 0'},{opacity:0,translate:innerWidth<=760?'0 32px':'0 8px'}],155)
 if(a)a.onfinish=()=>sheet.close()
 else sheet.close()
}
history.scrollRestoration='manual'
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return
 const rail=a.closest('.nearby .grid')
 history.replaceState({...history.state,offset:scrollY,frame,rail:rail?.scrollLeft},'')
})
// Keep the original link as the target even if a reveal moves it during the tap.
// Leave native scrolling, long presses, pinch zoom and external links alone.
let tap
const tapLink='main article a[href^="#"],main a.text[href^="#"],main a.moreCourts,main .destinations a'
document.addEventListener('touchstart',e=>{
 tap=null
 const link=e.target.closest(tapLink)
 if(!link||e.touches.length!==1)return
 const t=e.touches[0]
 tap={link,x:t.clientX,y:t.clientY,id:t.identifier,time:e.timeStamp,scroll:scrollY,rail:link.closest('.nearby .grid')?.scrollLeft}
},{passive:true})
function moved(t){
 return t.identifier!==tap.id||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>10||
  Math.abs(scrollY-tap.scroll)>3||Math.abs((tap.link.closest('.nearby .grid')?.scrollLeft??0)-(tap.rail??0))>3
}
document.addEventListener('touchmove',e=>{
 if(tap&&(e.touches.length!==1||moved(e.touches[0])))tap=null
},{passive:true})
document.addEventListener('touchcancel',()=>{tap=null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!tap)return
 const {link,time}=tap
 const valid=e.cancelable&&!e.defaultPrevented&&!e.touches.length&&e.timeStamp-time<500&&link.isConnected&&!moved(e.changedTouches[0])
 tap=null
 if(!valid)return
 e.preventDefault()
 link.click()
},{passive:false})
const route=window.onhashchange
window.onhashchange=e=>{
 observer?.disconnect()
 route(e)
 mainChanges.takeRecords()
 const rail=$('.nearby .grid')
 if(rail&&history.state?.rail)rail.scrollLeft=history.state.rail
 const enter=history.state?.offset==null
 if($('.hero')&&scrollY===0)intro()
 else play($('main'),[{opacity:.25},{opacity:1}],300)
 if(enter)seenCards.clear()
 revealCards(enter)
}
intro()
revealCards(true)
// A save, a filter change or a profile edit replaces the main DOM without navigation.
const mainChanges=new MutationObserver(()=>revealCards(false))
mainChanges.observe($('main'),{childList:true})

// A hash change alone does not fetch a new copy of the prototype.
if(location.protocol.startsWith('http')){
 const build=document.querySelector('script[src^="motion.js"]').src
 async function checkBuild(){
  if(document.hidden||document.querySelector('dialog[open],input:focus,textarea:focus'))return
  try{
   const response=await fetch(location.pathname,{cache:'no-store'})
   if(!response.ok)return
   const html=await response.text()
   const next=html.match(/src="(motion\.js\?v=[\w.-]+)"/)?.[1]
   if(next&&new URL(next,location.href).href!==build){
    const url=new URL(location.href)
    url.searchParams.set('v',next.split('=')[1])
    location.replace(url.href)
   }
  }catch{ /* Local Wi-Fi may be unavailable. */ }
 }
 document.addEventListener('visibilitychange',checkBuild)
 window.addEventListener('pageshow',checkBuild)
}
