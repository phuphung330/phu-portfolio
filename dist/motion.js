import { gsap, ScrollTrigger } from './animation.js';

export function createMotion(scene, reveal) {
  let context, enabled=true;
  const hero=document.querySelector('.hero');
  const chapters=[...document.querySelectorAll('.chapter')];
  function build() {
    context?.revert();
    gsap.killTweensOf('.site-header,.hero-ink');
    gsap.set('.site-header,.hero-ink',{clearProps:'transform'});
    document.body.classList.toggle('has-motion',enabled);
    document.querySelector('.site-header').classList.remove('header-away','header-scrolled');
    chapters.forEach((item,i)=>item.classList.toggle('is-active',i===0));
    hero.dataset.beat='0';scene?.setProgress?.(0);
    if(!enabled){ScrollTrigger.refresh();return;}
    context=gsap.context(()=>{
      let beat=-1;
      const timeline=gsap.timeline({scrollTrigger:{id:'hero-story',trigger:hero,start:'top top',end:()=>'+='+innerHeight*(innerWidth<900?2.1:2.65),scrub:.55,pin:true,anticipatePin:1,refreshPriority:10,invalidateOnRefresh:true},onUpdate:()=>{
        const p=timeline.progress();scene?.setProgress?.(p);
        const next=p<.28?0:p<.68?1:2;
        if(next!==beat){beat=next;hero.dataset.beat=String(beat);chapters.forEach((item,i)=>item.classList.toggle('is-active',i===beat));}
      }});
      timeline.to({},{duration:3.3},0)
        .to('.panel-teach .hero-word',{yPercent:-120,rotationX:45,stagger:.1,duration:.7,ease:'power2.inOut'},.6)
        .set('.panel-teach',{autoAlpha:0},1.4)
        .set('.panel-build',{autoAlpha:1},.84)
        .fromTo('.panel-build .hero-word',{yPercent:125,rotationX:-55},{yPercent:0,rotationX:0,stagger:.1,duration:.85,ease:'back.out(1.2)'},.84)
        .to('.caption-teach',{autoAlpha:0,y:-12,duration:.25},.7)
        .fromTo('.caption-build',{autoAlpha:0,y:15},{autoAlpha:1,y:0,duration:.3},1.02)
        .to('.panel-build .hero-word',{yPercent:-125,rotationX:45,stagger:.1,duration:.65,ease:'power2.inOut'},1.95)
        .set('.panel-build',{autoAlpha:0},2.7)
        .set('.panel-connect',{autoAlpha:1},2.2)
        .fromTo('.panel-connect .hero-word',{yPercent:125,rotationX:-55},{yPercent:0,rotationX:0,stagger:.1,duration:.85,ease:'back.out(1.2)'},2.2)
        .to('.caption-build',{autoAlpha:0,y:-12,duration:.25},2.05)
        .fromTo('.caption-connect',{autoAlpha:0,y:15},{autoAlpha:1,y:0,duration:.3},2.38)
        .to('.hero-art',{rotation:-8,xPercent:-6,scale:.84,duration:.8,ease:'power2.inOut'},2.2)
        .to('.chapter-progress',{scaleX:1,duration:3.3,ease:'none'},0)
        .to('.hero-scroll-sign',{rotation:180,duration:3.3,ease:'none'},0);

      // Direction and speed remain visible on the return scroll.
      const ticker=gsap.to('.ticker-track',{xPercent:-50,duration:32,repeat:-1,ease:'none'});
      ticker.totalTime(320);
      let headerTween, inkTween, tickerSpeedTween;
      const resetInk=gsap.delayedCall(.12,()=>{inkTween?.kill();inkTween=gsap.to('.hero-ink',{skewY:0,duration:.65,ease:'elastic.out(1,.65)'});}).pause();
      let lastDirection=1, headerHidden=false;
      ScrollTrigger.create({id:'direction-motion',start:0,end:'max',onUpdate:self=>{
        const velocity=self.getVelocity(), direction=self.direction;
        if(direction!==lastDirection){lastDirection=direction;tickerSpeedTween?.kill();tickerSpeedTween=gsap.to(ticker,{timeScale:direction,duration:.45});}
        const header=document.querySelector('.site-header');
        const hidden=scrollY>100&&direction>0;
        header.classList.toggle('header-scrolled',scrollY>100);
        if(hidden!==headerHidden){headerHidden=hidden;header.classList.toggle('header-away',hidden);headerTween?.kill();headerTween=gsap.to(header,{yPercent:hidden?-105:0,duration:.38,ease:'power2.out'});}
        if(hero.getBoundingClientRect().bottom>0){inkTween?.kill();inkTween=gsap.to('.hero-ink',{skewY:gsap.utils.clamp(-1.5,1.5,velocity/-1800),duration:.22});resetInk.restart(true);}
      }});

      const reversible={toggleActions:'play none none reverse'};
      document.querySelectorAll('.section-kicker').forEach(kicker=>{
        gsap.fromTo(kicker,{'--rule-progress':0},{'--rule-progress':1,ease:'none',scrollTrigger:{trigger:kicker,start:'top 94%',end:'top 58%',scrub:.45}});
        gsap.from(kicker.children,{y:20,opacity:0,stagger:.08,duration:.65,ease:'back.out(1.4)',scrollTrigger:{trigger:kicker,start:'top 92%',...reversible}});
      });
      gsap.fromTo('.about-copy>p:first-of-type',{'--read-progress':'0%'},{'--read-progress':'100%',ease:'none',scrollTrigger:{trigger:'.about-copy',start:'top 85%',end:'top 35%',scrub:.4}});
      gsap.from('.hello-tag',{rotation:14,y:50,ease:'back.out(2)',duration:1,scrollTrigger:{trigger:'.about-copy',start:'top 86%',...reversible}});
      gsap.to('.asterisk',{rotation:210,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'bottom top',scrub:.6}});
      gsap.from('.identity-tags span',{y:60,rotation:i=>i?-12:9,opacity:0,stagger:.15,duration:.9,ease:'elastic.out(1,.65)',scrollTrigger:{trigger:'.identity-tags',start:'top 92%',...reversible}});
      gsap.to('.giant-star',{rotation:-140,ease:'none',scrollTrigger:{trigger:'.expertise',start:'top bottom',end:'bottom top',scrub:.6}});
      gsap.from('.skills-list details',{y:130,rotation:i=>[9,-7,12][i],scale:.88,stagger:.16,duration:1.25,ease:'elastic.out(1,.7)',scrollTrigger:{trigger:'.skills-list',start:'top 88%',...reversible}});
      document.querySelectorAll('.manifesto-line').forEach((line,i)=>{
        gsap.fromTo(line,{xPercent:i%2?14:-12},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top 88%',end:'top 13%',scrub:.6}});
      });
      gsap.from('.manifesto-eyes',{scale:.2,rotation:-25,duration:1.1,ease:'elastic.out(1,.6)',scrollTrigger:{trigger:'.manifesto',start:'top 75%',...reversible}});
      gsap.from('.social-flaps>a',{rotationX:-80,transformOrigin:'50% 0%',stagger:.12,duration:1.6,ease:'elastic.out(1,.65)',scrollTrigger:{trigger:'.social-flaps',start:'top 95%',...reversible}});
      document.querySelectorAll('.about h2,.work-heading h2,.expertise h2,.contact-title').forEach(heading=>{
        ScrollTrigger.create({trigger:heading,start:'top 85%',end:'bottom 15%',onEnterBack:()=>reveal(heading,'bottom-right','decode')});
      });
      return ()=>{resetInk.kill();headerTween?.kill();inkTween?.kill();tickerSpeedTween?.kill();};
    });
    ScrollTrigger.sort();ScrollTrigger.refresh();
  }
  const listeners=[];
  [...document.querySelectorAll('.header-contact,.round-link b,.contact-title>b,.project-cta,.gallery-arrows button')].forEach(element=>{
    const move=event=>{if(!enabled||event.pointerType!=='mouse')return;const r=element.getBoundingClientRect();gsap.to(element,{x:(event.clientX-r.left-r.width/2)*.16,y:(event.clientY-r.top-r.height/2)*.16,duration:.35});};
    const leave=()=>gsap.to(element,{x:0,y:0,duration:.7,ease:'elastic.out(1,.5)'});
    element.addEventListener('pointermove',move);element.addEventListener('pointerleave',leave);listeners.push(()=>{element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',leave);});
  });
  document.querySelectorAll('.social-flaps>a').forEach((element,i)=>{
    const move=()=>{if(enabled)gsap.to(element,{rotationX:-13,rotationZ:i?2:-2,duration:.6,ease:'elastic.out(1,.5)'});};
    const leave=()=>gsap.to(element,{rotationX:0,rotationZ:0,duration:.85,ease:'elastic.out(1,.45)'});
    element.addEventListener('pointerenter',move);element.addEventListener('pointerleave',leave);element.addEventListener('focus',move);element.addEventListener('blur',leave);
    listeners.push(()=>{element.removeEventListener('pointerenter',move);element.removeEventListener('pointerleave',leave);element.removeEventListener('focus',move);element.removeEventListener('blur',leave);});
  });
  const eyes=event=>{if(!enabled||event.pointerType!=='mouse')return;const face=document.querySelector('.manifesto-eyes');const r=face.getBoundingClientRect();const x=Math.max(-15,Math.min(15,(event.clientX-r.left-r.width/2)/25));const y=Math.max(-12,Math.min(12,(event.clientY-r.top-r.height/2)/30));gsap.to('.manifesto-eyes b',{x,y,duration:.3});};
  document.querySelector('.manifesto').addEventListener('pointermove',eyes,{passive:true});
  build();
  return {setEnabled(value){enabled=value;build();},destroy(){context?.revert();listeners.forEach(fn=>fn());document.querySelector('.manifesto').removeEventListener('pointermove',eyes);}};
}
