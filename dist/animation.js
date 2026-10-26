// The distributed GSAP files are UMD, so load them as classic scripts (not strict ESM).
function loadScript(file) {
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=new URL(file,import.meta.url).href;
    script.onload=resolve;script.onerror=()=>reject(new Error(`Unable to load ${file}`));document.head.append(script);
  });
}
await loadScript('./vendor/gsap.min.js');
await loadScript('./vendor/ScrollTrigger.min.js');
export const gsap = window.gsap;
export const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);
