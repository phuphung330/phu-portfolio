import { gsap, ScrollTrigger } from './animation.js';

export function createGallery(reveal) {
  const pin=document.querySelector('.gallery-pin'), viewport=pin.querySelector('.gallery-viewport'), track=pin.querySelector('.project-grid');
  const cards=[...track.querySelectorAll('.project')], tabs=pin.querySelector('.gallery-tabs');
  const previous=document.querySelector('#gallery-prev'), next=document.querySelector('#gallery-next');
  const wide=matchMedia('(min-width: 900px)');
  let visible=cards, current=-1, enabled=true, tween, context, resizeTimer;
  cards.forEach((card,index)=>{
    const info=card.querySelector('.project-info');
    const indexNode=document.createElement('span');indexNode.className='project-big-index mono';indexNode.textContent=String(index+1).padStart(2,'0');info.prepend(indexNode);
    const cta=document.createElement('button');cta.type='button';cta.className='project-cta';cta.dataset.open=card.dataset.project;cta.setAttribute('aria-haspopup','dialog');cta.textContent='Khám phá dự án ↗';info.append(cta);
  });
  function active(index, animate=true) {
    const value=Math.max(0,Math.min(visible.length-1,index));if(value===current)return;
    current=value;
    cards.forEach(card=>card.classList.toggle('is-current',card===visible[current]));
    [...tabs.children].forEach((tab,i)=>{tab.setAttribute('aria-current',i===current?'true':'false');});
    document.querySelector('#gallery-current').textContent=String(current+1).padStart(2,'0');
    previous.disabled=current===0;next.disabled=current===visible.length-1;
    pin.querySelector('.gallery-progress i').style.width=`${(current+1)/visible.length*100}%`;
    if(animate) {
      const card=visible[current], image=card.querySelector('img');
      const run=()=>{if(!card.hidden)reveal(card.querySelector('.screen-frame'),'center','dither');};
      if(image.complete)run();else image.addEventListener('load',run,{once:true});
    }
  }
  function go(index) {
    const value=Math.max(0,Math.min(visible.length-1,index));
    if(tween?.scrollTrigger) {
      const trigger=tween.scrollTrigger;
      const position=trigger.start+(trigger.end-trigger.start)*value/Math.max(1,visible.length-1);
      window.scrollTo({top:Math.min(trigger.end-1,position+1),behavior:enabled?'smooth':'instant'});
    } else viewport.scrollTo({left:value*viewport.clientWidth,behavior:enabled?'smooth':'instant'});
    if(!enabled)active(value,false);
  }
  function rebuild() {
    context?.revert();tween=null;
    visible=cards.filter(card=>!card.hidden);current=-1;viewport.scrollLeft=0;
    pin.classList.toggle('scroll-gallery',wide.matches&&enabled&&visible.length>1);
    tabs.replaceChildren();
    visible.forEach((card,index)=>{const tab=document.createElement('button');tab.type='button';tab.textContent=card.querySelector('h3').textContent;tab.setAttribute('aria-label',`Xem ${tab.textContent}`);tab.addEventListener('click',()=>go(index));tabs.append(tab);});
    document.querySelector('#gallery-total').textContent=String(visible.length).padStart(2,'0');
    context=gsap.context(()=>{
      gsap.set(track,{x:0});
      if(wide.matches&&enabled&&visible.length>1) {
        tween=gsap.to(track,{x:()=>-(visible.length-1)*viewport.clientWidth,ease:'none',scrollTrigger:{trigger:pin,start:'top top',end:()=>`+=${(visible.length-1)*innerHeight*.9}`,pin:true,scrub:.65,invalidateOnRefresh:true,refreshPriority:5,anticipatePin:1,onUpdate:self=>active(Math.round(self.progress*(visible.length-1)))}});
      }
    },pin);
    active(0,false);ScrollTrigger.sort();ScrollTrigger.refresh();
  }
  const scroll=()=>{if(!tween)active(Math.round(viewport.scrollLeft/viewport.clientWidth));};
  viewport.addEventListener('scroll',scroll,{passive:true});
  track.addEventListener('focusin',event=>{const card=event.target.closest('.project');const index=visible.indexOf(card);if(index>=0&&index!==current)go(index);});
  previous.addEventListener('click',()=>go(current-1));next.addEventListener('click',()=>go(current+1));
  const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(rebuild,180);};
  window.addEventListener('resize',resize);
  rebuild();
  return { setEnabled(value){enabled=value;rebuild();}, refresh(){rebuild();}, destroy(){context?.revert();clearTimeout(resizeTimer);viewport.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize);} };
}
