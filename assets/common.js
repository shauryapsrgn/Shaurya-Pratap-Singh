/* Shared behaviour: smooth scroll, essay reader, image viewer. */
(function(){
'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduced)root.classList.add('reduced');
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=(n,alt,cls)=>{const d=(window.SPS&&SPS.dims&&SPS.dims[n])||null;return `<img src="assets/img/${n}.webp" alt="${esc(alt||'')}"${d?` width="${d[0]}" height="${d[1]}"`:''} loading="lazy" decoding="async"${cls?` class="${cls}"`:''}>`};
let lenis=null;

function initScroll(){
  if(reduced||!window.Lenis)return null;
  lenis=new Lenis({lerp:.1});
  if(window.gsap&&window.ScrollTrigger){
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
  }else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');const t=id==='#top'?0:$(id);if(t===null)return;e.preventDefault();lenis.scrollTo(t,{duration:1.5})}));
  return lenis;
}

/* reader */
document.body.insertAdjacentHTML('beforeend',
 '<div class="rd" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Essay"><div class="rd__bar"><span class="rd__crumb">Essay</span><button class="rd__x">Close ✕</button><i class="rd__p"></i></div><article class="rd__a"></article></div>'+
 '<div class="lbx" role="dialog" aria-modal="true" aria-label="Image viewer"><div class="lbx__top"><span class="lbx__n"></span><button class="lbx__x">Close ✕</button></div><div class="lbx__stage"><img alt=""></div><div class="lbx__bot"><div><b class="lbx__t"></b><span class="lbx__s"></span></div><div class="lbx__nav"><button class="lbx__prev">Prev</button><button class="lbx__next">Next</button></div></div></div>');
const rd=$('.rd'), art=$('.rd__a'), prog=$('.rd__p');
const E=window.ESSAYS||[];E.forEach(e=>{delete e.cover});
let back=null;
function openEssay(id){
  const i=E.findIndex(x=>x.id===id); if(i<0)return;
  const x=E[i], n=E[(i+1)%E.length];
  art.innerHTML=`<div class="rd__meta"><span>No. ${esc(x.number)}</span><span>${esc(x.category)}</span><span>${esc(x.date)}</span></div><h1>${esc(x.title)}</h1>${x.cover?`<div class="rd__cover">${img(x.cover,x.title)}</div>`:''}<div class="rd__body">${x.body}</div><button class="rd__next"><span>Next essay</span><b>${esc(n.title)}</b></button>`;
  $$('.rd__body a',art).forEach(a=>{a.target='_blank';a.rel='noopener'});
  $('.rd__next',art).onclick=()=>openEssay(n.id);
  $('.rd__crumb').textContent=`Essay ${x.number} of ${String(E.length).padStart(3,'0')}`;
  rd.scrollTop=0;prog.style.width=0;
  if(!rd.classList.contains('open')){back=document.activeElement;rd.classList.add('open');lenis&&lenis.stop()}
  $('.rd__x').focus({preventScroll:true});
}
function closeEssay(){rd.classList.remove('open');lenis&&lenis.start();back&&back.focus({preventScroll:true})}
$('.rd__x').onclick=closeEssay;
rd.addEventListener('scroll',()=>{const m=rd.scrollHeight-rd.clientHeight;prog.style.width=(m>0?rd.scrollTop/m*100:0)+'%'});

/* viewer */
const lb=$('.lbx'), lbImg=$('.lbx__stage img');
let list=[], li=0;
function show(i){li=(i+list.length)%list.length;const [n,t,s]=list[li];lbImg.src=`assets/img/${n}.webp`;lbImg.alt=t;$('.lbx__t').textContent=t;$('.lbx__s').textContent=s||'';$('.lbx__n').textContent=String(li+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')}
function openViewer(items,i){list=items;show(i);lb.classList.add('open');lenis&&lenis.stop();$('.lbx__x').focus({preventScroll:true})}
function closeViewer(){lb.classList.remove('open');lenis&&lenis.start()}
$('.lbx__x').onclick=closeViewer;$('.lbx__prev').onclick=()=>show(li-1);$('.lbx__next').onclick=()=>show(li+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lbx__stage'))closeViewer()});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(lb.classList.contains('open'))closeViewer();else if(rd.classList.contains('open'))closeEssay()}
  if(lb.classList.contains('open')){if(e.key==='ArrowRight')show(li+1);if(e.key==='ArrowLeft')show(li-1)}
});

/* wire any [data-essay] and [data-view] in the page (call after rendering) */
function wire(){
  $$('[data-essay]').forEach(b=>b.addEventListener('click',()=>openEssay(b.dataset.essay)));
  const groups={};
  $$('[data-view]').forEach(b=>{const g=b.dataset.group||'all';(groups[g]=groups[g]||[]).push(b)});
  Object.values(groups).forEach(arr=>arr.forEach((b,i)=>b.addEventListener('click',()=>{
    const vis=arr.filter(x=>x.offsetParent!==null);
    openViewer(vis.map(x=>[x.dataset.view,x.dataset.cap,x.dataset.sub]),Math.max(0,vis.indexOf(b)));
  })));
  $$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const o=b.textContent;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch(e){b.textContent=b.dataset.copy}setTimeout(()=>b.textContent=o,1800)}));
}
function clock(el){const f=()=>{try{el.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}).format(new Date())}catch(e){}};f();setInterval(f,15000)}

window.SPSUI={$,$$,esc,img,reduced,initScroll,openEssay,openViewer,wire,clock,get lenis(){return lenis}};
})();
