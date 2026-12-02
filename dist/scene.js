import * as THREE from './vendor/three.module.js';

/** Language becomes code: quotation marks turn into a pair of HTML brackets. */
export function createScene(canvas, host) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 2.1, -2.1, .1, 30);
  camera.position.set(0, 0, 9);
  const root = new THREE.Group(); scene.add(root);
  const resources = [];
  const keep = thing => { resources.push(thing); return thing; };

  // A generated softbox environment keeps every asset local and the type legible.
  const environmentCanvas = document.createElement('canvas');
  environmentCanvas.width = 512; environmentCanvas.height = 256;
  const ec = environmentCanvas.getContext('2d');
  const gradient = ec.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#fbf8eb'); gradient.addColorStop(.3,'#999bc6');
  gradient.addColorStop(.52,'#24294f'); gradient.addColorStop(1,'#f1f1ff');
  ec.fillStyle=gradient; ec.fillRect(0,0,512,256);
  ec.fillStyle='#ffffff'; ec.fillRect(30,15,95,180); ec.fillRect(325,10,120,70);
  const envTexture = keep(new THREE.CanvasTexture(environmentCanvas));
  envTexture.mapping = THREE.EquirectangularReflectionMapping;
  envTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = keep(pmrem.fromEquirectangular(envTexture));
  scene.environment = envMap.texture; pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xfff9eb,0x262361,3));
  const key = new THREE.DirectionalLight(0xffffff,3.5); key.position.set(-3,5,5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc6d3ff,3); rim.position.set(4,-2,2); scene.add(rim);
  const ivory = keep(new THREE.MeshPhysicalMaterial({color:0xf5f3eb,metalness:.48,roughness:.21,clearcoat:1,clearcoatRoughness:.18}));
  const lime = keep(new THREE.MeshPhysicalMaterial({color:0xefff83,metalness:.08,roughness:.28,clearcoat:.8}));

  function extrude(shape) {
    const geometry=keep(new THREE.ExtrudeGeometry(shape,{depth:.32,bevelEnabled:true,bevelThickness:.08,bevelSize:.065,bevelSegments:4,steps:1,curveSegments:18}));
    geometry.translate(0,0,-.16);
    return geometry;
  }
  function polygon(points) {
    const shape=new THREE.Shape();shape.moveTo(...points[0]);
    points.slice(1).forEach(point=>shape.lineTo(...point));shape.closePath();return shape;
  }
  // The curled tail makes these actual quotation marks, rather than floating blocks.
  const comma=new THREE.Shape();
  comma.moveTo(-.28,.55);comma.quadraticCurveTo(-.38,.55,-.38,.43);
  comma.lineTo(-.38,-.04);comma.quadraticCurveTo(-.38,-.15,-.25,-.15);
  comma.lineTo(.02,-.15);comma.quadraticCurveTo(.02,-.44,-.25,-.67);
  comma.lineTo(-.12,-.83);comma.quadraticCurveTo(.42,-.5,.42,.06);
  comma.lineTo(.42,.43);comma.quadraticCurveTo(.42,.55,.3,.55);comma.closePath();
  const commaGeometry=extrude(comma);
  const quotation=new THREE.Group();root.add(quotation);
  [-1,1].forEach(side=>{
    const pair=new THREE.Group();quotation.add(pair);pair.position.x=side*1.03;
    if(side<0)pair.rotation.z=Math.PI;
    [-.27,.27].forEach(x=>{
      const mark=new THREE.Mesh(commaGeometry,ivory);mark.scale.set(.64,1.15,1);
      mark.position.set(x,.12,0);pair.add(mark);
    });
  });
  const code=new THREE.Group();root.add(code);
  const bracketGeometry=extrude(polygon([[.38,1],[-.6,.2],[-.6,-.2],[.38,-1],[.62,-.68],[-.16,0],[.62,.68]]));
  [-1,1].forEach(side=>{
    const bracket=new THREE.Mesh(bracketGeometry,ivory);code.add(bracket);
    bracket.position.x=side*1.2;
    if(side>0)bracket.rotation.z=Math.PI;
  });
  const slashGeometry=extrude(polygon([[-.55,-1.05],[-.18,-1.05],[.55,1.05],[.18,1.05]]));
  const slash=new THREE.Mesh(slashGeometry,lime);code.add(slash);

  // Render the same sculpture through a glyph atlas when ASCII is requested.
  const target=keep(new THREE.WebGLRenderTarget(1,1));
  const atlasCanvas=document.createElement('canvas');atlasCanvas.width=512;atlasCanvas.height=64;
  const ac=atlasCanvas.getContext('2d');ac.fillStyle='black';ac.fillRect(0,0,512,64);
  ac.fillStyle='white';ac.font='bold 52px monospace';ac.textAlign='center';ac.textBaseline='middle';
  [...' .:+*#%@'].forEach((c,i)=>ac.fillText(c,i*64+32,32));
  const atlas=keep(new THREE.CanvasTexture(atlasCanvas));atlas.minFilter=THREE.LinearFilter;atlas.magFilter=THREE.LinearFilter;
  const uniforms={tScene:{value:target.texture},tAtlas:{value:atlas},uResolution:{value:new THREE.Vector2(800,700)},uAscii:{value:0}};
  const postMaterial=keep(new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tScene; uniform sampler2D tAtlas; uniform vec2 uResolution; uniform float uAscii; varying vec2 vUv;
      void main(){vec4 source=texture2D(tScene,vUv);vec2 cell=vec2(8.,11.);vec2 grid=uResolution/cell;vec2 center=(floor(vUv*grid)+.5)/grid;vec4 sampleColor=texture2D(tScene,center);float light=dot(sampleColor.rgb,vec3(.299,.587,.114));float index=clamp(floor(light*7.),1.,7.);vec2 local=fract(vUv*grid);float glyph=texture2D(tAtlas,vec2((index+local.x)/8.,local.y)).r;vec3 color=mix(vec3(.75,.77,1.),vec3(.94,1.,.52),light);vec4 ascii=vec4(color,glyph*sampleColor.a);gl_FragColor=mix(source,ascii,uAscii);}`
  }));
  const postScene=new THREE.Scene();postScene.add(new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),postMaterial));
  const postCamera=new THREE.Camera();
  let active=true,visible=true,destroyed=false,contextLost=false,raf=0,last=0,scroll=0,ascii=0,asciiGoal=0,manualAscii;
  let pointerX=0,pointerY=0,drag=0,down=false,lastX=0,easedX=0,easedY=0,easedDrag=0,dirty=true;
  const clamp=value=>Math.min(1,Math.max(0,value));
  const smooth=value=>{const v=clamp(value);return v*v*(3-2*v);};
  function update(dt=1/60) {
    const blend=1-Math.exp(-13*dt);
    easedX+=(pointerX-easedX)*blend;easedY+=(pointerY-easedY)*blend;easedDrag+=(drag-easedDrag)*blend;
    const morph=smooth((scroll-.12)/.35);
    quotation.visible=morph<.999;
    quotation.rotation.y=morph*Math.PI/2;
    quotation.scale.setScalar(1-morph*.25);
    quotation.position.z=-morph*.4;
    code.visible=morph>.001;
    code.rotation.y=-(1-morph)*Math.PI/2;
    code.scale.setScalar(.75+morph*.25);
    code.position.z=-(1-morph)*.4;
    slash.scale.y=.25+.75*morph;
    // Scroll determines the pose. Reversing scroll retraces it exactly.
    root.rotation.set(-.08+(active?easedY*.15:0),-.18+(active?easedX*.3+easedDrag:0)+smooth((scroll-.65)/.35)*.18,.025);
    ascii+=(asciiGoal-ascii)*blend;uniforms.uAscii.value=ascii;
  }
  function render(){if(destroyed||contextLost)return;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.clear();renderer.render(postScene,postCamera);}
  function resize(){
    const r=host.getBoundingClientRect();if(!r.width||!r.height||destroyed)return;
    renderer.setSize(r.width,r.height,false);
    const aspect=r.width/r.height,halfHeight=Math.max(1.55,2.3/aspect);
    camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;camera.top=halfHeight;camera.bottom=-halfHeight;camera.updateProjectionMatrix();
    const size=new THREE.Vector2();renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);uniforms.uResolution.value.copy(size);update();render();
  }
  function unsettled(){return Math.abs(asciiGoal-ascii)+Math.abs(pointerX-easedX)+Math.abs(pointerY-easedY)+Math.abs(drag-easedDrag)>.0005;}
  function wake(){dirty=true;if(!raf&&active&&visible&&!document.hidden&&!destroyed&&!contextLost){last=0;raf=requestAnimationFrame(tick);}}
  function tick(now){
    raf=0;if(destroyed||contextLost||!active||!visible||document.hidden)return;
    const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
    if(dirty||unsettled()){dirty=false;update(dt);render();}
    if(unsettled())raf=requestAnimationFrame(tick);
  }
  function sync(){if(raf)cancelAnimationFrame(raf);raf=0;if(active&&visible&&!document.hidden)wake();else if(!destroyed&&!contextLost){update();render();}}
  const pointermove=e=>{if(!active)return;const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;if(down){drag=Math.max(-.65,Math.min(.65,drag+(e.clientX-lastX)*.006));lastX=e.clientX;}wake();};
  const pointerdown=e=>{if(active&&e.pointerType==='mouse'){down=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging');}};
  const pointerup=()=>{down=false;canvas.classList.remove('is-dragging');};
  const pointerleave=()=>{pointerX=0;pointerY=0;wake();};
  canvas.addEventListener('pointermove',pointermove,{passive:true});canvas.addEventListener('pointerdown',pointerdown);
  canvas.addEventListener('pointerup',pointerup);canvas.addEventListener('pointercancel',pointerup);canvas.addEventListener('pointerleave',pointerleave);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(host);
  const resizer=new ResizeObserver(resize);resizer.observe(host);
  document.addEventListener('visibilitychange',sync);
  const lost=e=>{e.preventDefault();contextLost=true;active=false;sync();canvas.dispatchEvent(new CustomEvent('scene-unavailable'));};canvas.addEventListener('webglcontextlost',lost);
  resize();update();render();sync();canvas.dataset.renderer='three';canvas.dataset.sculpture='language-to-code';
  return {
    setEnabled(value){active=value;sync();},
    setProgress(value){scroll=clamp(value);if(manualAscii===undefined)asciiGoal=Math.sin(scroll*Math.PI)*.65;if(active)wake();else{update();render();}},
    setAscii(value){manualAscii=value;asciiGoal=value;if(active)wake();else{ascii=value;uniforms.uAscii.value=value;render();}},
    destroy(){destroyed=true;if(raf)cancelAnimationFrame(raf);observer.disconnect();resizer.disconnect();document.removeEventListener('visibilitychange',sync);canvas.removeEventListener('pointermove',pointermove);canvas.removeEventListener('pointerdown',pointerdown);canvas.removeEventListener('pointerup',pointerup);canvas.removeEventListener('pointercancel',pointerup);canvas.removeEventListener('pointerleave',pointerleave);canvas.removeEventListener('webglcontextlost',lost);resources.forEach(r=>r.dispose?.());renderer.dispose();}
  };
}
