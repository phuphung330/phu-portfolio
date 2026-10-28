/** Canvas fallback: the same language → code story, rendered as ASCII type. */
export function createOrbit(canvas, hero) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return {setEnabled(){},setProgress(){},setAscii(){},destroy(){}};
  const mask=document.createElement('canvas');mask.width=520;mask.height=360;
  const ink=mask.getContext('2d');
  let enabled=true,visible=true,frame=0,scroll=0,destroyed=false;
  canvas.width=520;canvas.height=360;
  const draw=()=>{
    if(destroyed)return;
    ctx.clearRect(0,0,520,360);ink.clearRect(0,0,520,360);
    ink.fillStyle='#fff';ink.textAlign='center';ink.textBaseline='middle';
    const code=scroll>.3;
    ink.font=code?'bold 174px monospace':'bold 215px Georgia';
    ink.fillText(code?'</>':'“ ”',260,code?180:215);
    const pixels=ink.getImageData(0,0,520,360).data;
    const ramp='.:+#@';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    for(let y=15;y<350;y+=12)for(let x=10;x<510;x+=9){
      if(pixels[(y*520+x)*4+3]<100)continue;
      ctx.fillStyle=code&&x>225&&x<295?'#efff83':'#f5f3eb';
      ctx.fillText(ramp[(Math.floor(x/9)+Math.floor(y/12))%ramp.length],x,y);
    }
  };
  const requestDraw=()=>{if(!frame&&!destroyed&&visible&&!document.hidden)frame=requestAnimationFrame(()=>{frame=0;draw();});};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestDraw();});observer.observe(hero);
  const visibility=()=>{if(!document.hidden)requestDraw();};document.addEventListener('visibilitychange',visibility);
  draw();canvas.dataset.sculpture='language-to-code';
  return {
    setEnabled(value){enabled=value;if(!enabled&&frame){cancelAnimationFrame(frame);frame=0;}draw();},
    setProgress(value){scroll=Math.max(0,Math.min(1,value));requestDraw();},
    setAscii(){requestDraw();},
    destroy(){destroyed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',visibility);}
  };
}
