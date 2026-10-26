import { gsap, ScrollTrigger } from './animation.js';

export function createMotion(scene, reveal) {
  let context, enabled=true;
  const hero=document.querySelector('.hero');
  function build() {
    context?.revert();
    document.body.classList.toggle('has-motion',enabled);
    if(!enabled){scene?.setProgress?.(0);ScrollTrigger.refresh();return;}
    context=gsap.context(()=>{
      const mm=gsap.matchMedia();
      mm.add('(min-width: 900px)',()=>{
        const timeline=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:()=>`+=${innerHeight*1.4}`,scrub:.8,pin:true,anticipatePin:1,refreshPriority:10,onUpdate:self=>scene?.setProgress?.(self.progress)}});
        timeline.to('#hero-title>span',{xPercent:-140,opacity:0,stagger:.055,duration:.5},.05)
          .to('.experience-sticker',{rotation:28,x:-220,y:100,opacity:0,duration:.4},.08)
          .to('.shot-englab',{y:-250,x:130,rotation:35,opacity:0,duration:.5},0)
          .to('.shot-speak',{y:210,x:190,rotation:-25,opacity:0,duration:.5},0)
          .to('.hero-art #three-scene',{xPercent:-5,scale:1.08,duration:.7},.1)
          .fromTo('.hero-second',{autoAlpha:0,x:-65},{autoAlpha:1,x:0,duration:.45},.5)
          .to('.hero-bottom>p',{opacity:0,duration:.3},.3)
          .to('.hero-second',{y:-20,duration:.3},.95);
      });
      gsap.from('.hello-tag',{rotation:14,y:50,ease:'back.out(2)',duration:1,scrollTrigger:{trigger:'.about-copy',start:'top 86%',once:true}});
      gsap.to('.asterisk',{rotation:210,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'bottom top',scrub:1}});
      gsap.from('.identity-tags span',{y:60,rotation:i=>i?-12:9,opacity:0,stagger:.15,duration:.9,ease:'elastic.out(1,.65)',scrollTrigger:{trigger:'.identity-tags',start:'top 92%',once:true}});
      gsap.to('.giant-star',{rotation:-140,ease:'none',scrollTrigger:{trigger:'.expertise',start:'top bottom',end:'bottom top',scrub:1}});
      gsap.from('.skills-list details',{y:130,rotation:i=>[9,-7,12][i],scale:.88,stagger:.16,duration:1.25,ease:'elastic.out(1,.7)',scrollTrigger:{trigger:'.skills-list',start:'top 88%',once:true}});
      document.querySelectorAll('.manifesto-line').forEach((line,i)=>{
        gsap.fromTo(line,{xPercent:i%2?14:-12},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top 88%',end:'top 13%',scrub:1}});
      });
      gsap.from('.manifesto-eyes',{scale:.2,rotation:-25,duration:1.1,ease:'elastic.out(1,.6)',scrollTrigger:{trigger:'.manifesto',start:'top 75%',once:true}});
      gsap.from('.social-flaps>a',{rotationX:-80,transformOrigin:'50% 0%',stagger:.12,duration:1.6,ease:'elastic.out(1,.65)',scrollTrigger:{trigger:'.social-flaps',start:'top 95%',once:true}});
    });
    ScrollTrigger.sort();ScrollTrigger.refresh();
  }
  // Small cursor reactions leave the native pointer visible and work without capturing scroll.
  const magnetic=[...document.querySelectorAll('.header-contact,.round-link b,.contact-title>b')];
  const listeners=[];
  magnetic.forEach(element=>{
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
