/* Shaurya Pratap Singh, portfolio 2026 */
(function(){
'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const root=document.documentElement;
const reduced=root.classList.contains('reduced');
const hasGSAP=!!window.gsap;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
let lenis=null;

/* clock */
const clock=$('.clock');
function tick(){try{clock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}).format(new Date())}catch(e){}}
if(clock){tick();setInterval(tick,15000)}

/* fit giant type to its container */
function fit(el){
  const box=el.parentElement; el.style.fontSize='100px';
  const w=el.scrollWidth||1; const target=box.clientWidth;
  el.style.fontSize=(100*target/w*0.995)+'px';
}
const fitEls=$$('.hero__name,.wordmark');
function fitAll(){fitEls.forEach(fit)}

/* menu */
const menu=$('#menu'), menuBtn=$('.nav__menu');
function setMenu(o){menu.classList.toggle('open',o);menuBtn.setAttribute('aria-expanded',o);if(lenis)o?lenis.stop():lenis.start()}
menuBtn.addEventListener('click',()=>setMenu(true));
$('.menu__close').addEventListener('click',()=>setMenu(false));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* anchor links through lenis */
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const id=a.getAttribute('href'); const t=id==='#top'?0:$(id); if(t===null)return;
  e.preventDefault();
  if(lenis)lenis.scrollTo(t,{duration:1.6,offset:0});
  else if(t===0)window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
  else t.scrollIntoView({behavior:reduced?'auto':'smooth'});
}));

/* roles accordion */
$$('.role button.role__head').forEach(b=>b.addEventListener('click',()=>{
  const li=b.closest('.role'); const o=!li.classList.contains('open');
  li.classList.toggle('open',o); b.setAttribute('aria-expanded',o);
  setTimeout(()=>window.ScrollTrigger&&ScrollTrigger.refresh(),650);
}));

/* filters */
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{
  $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const f=b.dataset.f;
  $$('.tile').forEach(t=>{t.classList.toggle('hide',f!=='all'&&t.dataset.cat!==f);t.style.opacity=1;t.style.transform='none'});
  window.ScrollTrigger&&ScrollTrigger.refresh();
}));

/* copy email */
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  const old=b.textContent;
  try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch(e){b.textContent=b.dataset.copy}
  setTimeout(()=>b.textContent=old,1800);
}));

/* lightbox */
const lb=$('.lb'), lbImg=$('.lb__stage img');
let lbList=[], lbI=0;
function lbShow(i){
  lbI=(i+lbList.length)%lbList.length; const b=lbList[lbI];
  lbImg.src='assets/img/'+b.dataset.lb+'.webp'; lbImg.alt=b.dataset.cap;
  $('.lb__t').textContent=b.dataset.cap; $('.lb__s').textContent=b.dataset.sub;
  $('.lb__count').textContent=String(lbI+1).padStart(2,'0')+' / '+String(lbList.length).padStart(2,'0');
}
function lbOpen(b){
  const inCovers=b.closest('.covers');
  lbList=inCovers?$$('.covers [data-lb]'):$$('.masonry .tile:not(.hide) [data-lb]');
  lbShow(lbList.indexOf(b)); lb.classList.add('open');$('.cursor').classList.remove('big'); lenis&&lenis.stop(); $('.lb__close').focus({preventScroll:true});
}
function lbClose(){lb.classList.remove('open');lenis&&lenis.start()}
$$('[data-lb]').forEach(b=>b.addEventListener('click',()=>lbOpen(b)));
$('.lb__close').addEventListener('click',lbClose);
$('.lb__prev').addEventListener('click',()=>lbShow(lbI-1));
$('.lb__next').addEventListener('click',()=>lbShow(lbI+1));
lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb__stage'))lbClose()});

/* essay reader */
const ESSAYS=window.ESSAYS||[];
const reader=$('.reader'), art=$('.reader article'), prog=$('.reader__progress');
let lastFocus=null;
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function openEssay(id){
  const i=ESSAYS.findIndex(x=>x.id===id); if(i<0)return;
  const x=ESSAYS[i], nx=ESSAYS[(i+1)%ESSAYS.length];
  art.innerHTML=
    '<div class="reader__meta mono"><span>No. '+esc(x.number)+'</span><span>'+esc(x.category)+'</span><span>'+esc(x.date)+'</span></div>'+
    '<h1>'+esc(x.title)+'</h1>'+
    (x.cover?'<div class="reader__cover"><img src="assets/img/'+x.cover+'.webp" alt="'+esc(x.title)+' cover"></div>':'')+
    '<div class="reader__body">'+x.body+'</div>'+
    '<button class="reader__next" data-next="'+nx.id+'"><span class="mono" style="color:var(--muted)">Next essay</span><b>'+esc(nx.title)+'</b></button>';
  $$('.reader__body a',art).forEach(a=>{a.target='_blank';a.rel='noopener'});
  $('.reader__crumb').textContent='Essay '+x.number+' of '+String(ESSAYS.length).padStart(3,'0');
  $('[data-next]',art).addEventListener('click',()=>openEssay(nx.id));
  reader.scrollTop=0; prog.style.width='0';
  if(!reader.classList.contains('open')){lastFocus=document.activeElement;reader.classList.add('open');$('.cursor').classList.remove('big');lenis&&lenis.stop()}
  $('.reader__close').focus({preventScroll:true});
}
function closeEssay(){reader.classList.remove('open');lenis&&lenis.start();lastFocus&&lastFocus.focus({preventScroll:true})}
$$('[data-essay]').forEach(b=>b.addEventListener('click',()=>openEssay(b.dataset.essay)));
$('.reader__close').addEventListener('click',closeEssay);
reader.addEventListener('scroll',()=>{const m=reader.scrollHeight-reader.clientHeight;prog.style.width=(m>0?reader.scrollTop/m*100:0)+'%'});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(lb.classList.contains('open'))lbClose();else if(reader.classList.contains('open'))closeEssay();else if(menu.classList.contains('open'))setMenu(false)}
  if(lb.classList.contains('open')){if(e.key==='ArrowRight')lbShow(lbI+1);if(e.key==='ArrowLeft')lbShow(lbI-1)}
});

/* cursor + hover previews (desktop only) */
if(fine){
  const cur=$('.cursor'), peek=$('.peek'), pImg=$('.peek img');
  let mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my,px=mx,py=my;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  (function loop(){cx+=(mx-cx)*.35;cy+=(my-cy)*.35;px+=(mx-px)*.12;py+=(my-py)*.12;
    cur.style.transform=`translate(${cx}px,${cy}px)`;peek.style.left=px+'px';peek.style.top=py+'px';requestAnimationFrame(loop)})();
  $$('[data-lb],[data-essay]').forEach(el=>{
    el.addEventListener('mouseenter',()=>{cur.classList.add('big');$('span',cur).textContent=el.dataset.essay?'Read':'View'});
    el.addEventListener('mouseleave',()=>cur.classList.remove('big'));
  });
  $$('[data-peek]').forEach(el=>{
    el.addEventListener('mouseenter',()=>{pImg.src=el.dataset.peek;peek.classList.add('on')});
    el.addEventListener('mouseleave',()=>peek.classList.remove('on'));
  });
}

/* without GSAP or with reduced motion: show everything and stop */
function plain(){
  $('.loader')&&$('.loader').remove();
  $$('[data-reveal]').forEach(el=>{el.style.opacity=1;el.style.transform='none'});
}
const fontsReady=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
if(!hasGSAP||reduced){fontsReady.then(fitAll);addEventListener('resize',fitAll);plain();return}

gsap.registerPlugin(ScrollTrigger,SplitText);

/* smooth scroll */
if(window.Lenis){
  lenis=new Lenis({lerp:.1,wheelMultiplier:1,smoothWheel:true});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}

const ease='expo.out';
const loader=$('.loader');
const seen=(()=>{try{return sessionStorage.getItem('sps-seen')==='1'}catch(e){return false}})();

fontsReady.then(()=>{
  fitAll();
  const heroSplit=new SplitText('.hero__name',{type:'chars',charsClass:'char'});
  const wmSplit=new SplitText('.wordmark',{type:'chars',charsClass:'char'});
  gsap.set(heroSplit.chars,{yPercent:105});
  gsap.set('[data-hero-fade]',{opacity:0,y:24});

  const intro=gsap.timeline({paused:true});
  intro.to(heroSplit.chars,{yPercent:0,duration:1.4,ease,stagger:.05})
       .to('[data-hero-fade]',{opacity:1,y:0,duration:1.2,ease,stagger:.08},.35);

  if(seen||!loader){loader&&loader.remove();intro.play()}
  else{
    lenis&&lenis.stop();
    const c={v:0}, num=$('.loader__count');
    const tl=gsap.timeline({onComplete:()=>{loader.remove();lenis&&lenis.start();try{sessionStorage.setItem('sps-seen','1')}catch(e){}}});
    tl.to(c,{v:100,duration:1.7,ease:'power2.inOut',onUpdate:()=>num.textContent=Math.round(c.v)})
      .to('.loader__words span',{yPercent:-200,duration:1.5,ease:'power3.inOut'},0.1)
      .to(loader,{clipPath:'inset(0 0 100% 0)',duration:1,ease:'expo.inOut'},'+=.1')
      .add(()=>intro.play(),'-=.55');
  }

  /* headline line reveals */
  $$('[data-split]').forEach(el=>{
    const s=new SplitText(el,{type:'lines',mask:'lines',linesClass:'ln'});
    gsap.from(s.lines,{yPercent:110,duration:1.2,ease,stagger:.08,scrollTrigger:{trigger:el,start:'top 85%'}});
  });

  /* about: words light up as you read */
  $$('[data-words]').forEach(el=>{
    const s=new SplitText(el,{type:'words'});
    gsap.fromTo(s.words,{opacity:.14},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:el,start:'top 78%',end:'bottom 45%',scrub:true}});
  });

  /* generic reveals */
  ScrollTrigger.batch('[data-reveal]',{start:'top 90%',onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:1.1,ease,stagger:.07,overwrite:true})});

  /* counters */
  $$('[data-count]').forEach(el=>{
    const n=+el.dataset.count, o={v:0};
    ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:n,duration:1.8,ease:'power3.out',onUpdate:()=>el.textContent=Math.round(o.v)})});
  });

  /* image parallax */
  $$('.about__img img,.prince__img img,[data-par] img').forEach(img=>{
    gsap.fromTo(img,{yPercent:-8},{yPercent:0,ease:'none',scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* dark sections open up like a page */
  $$('.dark').forEach(sec=>{
    gsap.fromTo(sec,{clipPath:'inset(0% 3% 0% 3% round 28px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:sec,start:'top bottom',end:'top 30%',scrub:true}});
  });

  /* covers: pinned sideways scroll on wide screens */
  const mm=gsap.matchMedia();
  mm.add('(min-width:900px)',()=>{
    const wrap=$('[data-covers]'), track=$('.covers__track'), bar=$('.covers__bar i');
    const dist=()=>track.scrollWidth-innerWidth;
    gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:wrap,start:'center center',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,
      onUpdate:s=>gsap.set(bar,{scaleX:s.progress})}});
  });

  /* marquee that speeds up with scrolling */
  const mt=$('.marquee__track');
  mt.innerHTML+=mt.innerHTML;
  let mx=0, dir=1, boost=0;
  gsap.ticker.add(()=>{
    const w=mt.scrollWidth/2;
    mx-=(.6+boost)*dir; boost*=.92;
    if(mx<=-w)mx+=w; if(mx>0)mx-=w;
    mt.style.transform=`translate3d(${mx}px,0,0)`;
  });
  if(lenis)lenis.on('scroll',e=>{boost=Math.min(Math.abs(e.velocity)*.35,14)});

  /* star spins with scroll */
  gsap.to('.nav .star',{rotate:360,ease:'none',scrollTrigger:{trigger:document.body,start:0,end:'max',scrub:.5}});

  /* footer wordmark rises */
  gsap.from(wmSplit.chars,{yPercent:100,duration:1.3,ease,stagger:.04,scrollTrigger:{trigger:'.wordmark-mask',start:'top 95%'}});

  let rw=innerWidth;
  addEventListener('resize',()=>{if(Math.abs(innerWidth-rw)<2)return;rw=innerWidth;fitAll();ScrollTrigger.refresh()});
  addEventListener('load',()=>ScrollTrigger.refresh());
});
})();
