import * as THREE from './vendor/three.module.js';

/** An original, procedural curiosity mascot. Three.js, no external model assets. */
export function createScene(canvas, host) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  camera.position.set(0, .25, 9.8);
  const root = new THREE.Group(); scene.add(root);
  const mascot = new THREE.Group(); root.add(mascot);
  const resources = [];
  const keep = thing => { resources.push(thing); return thing; };

  // Softbox environment gives the chrome visible reflections without a large HDR download.
  const environmentCanvas = document.createElement('canvas');
  environmentCanvas.width = 512; environmentCanvas.height = 256;
  const ec = environmentCanvas.getContext('2d');
  const gradient = ec.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#f3edff'); gradient.addColorStop(.32,'#535493'); gradient.addColorStop(.52,'#171938'); gradient.addColorStop(1,'#e7ddff');
  ec.fillStyle=gradient; ec.fillRect(0,0,512,256);
  ec.fillStyle='#ffffff'; ec.fillRect(30,30,75,150); ec.fillRect(325,10,120,70);
  ec.fillStyle='#d9e7ff'; ec.fillRect(240,150,30,100);
  const envTexture = keep(new THREE.CanvasTexture(environmentCanvas));
  envTexture.mapping = THREE.EquirectangularReflectionMapping;
  envTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = keep(pmrem.fromEquirectangular(envTexture)); scene.environment = envMap.texture; pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xf5f0ff,0x282176,2.5));
  const key = new THREE.DirectionalLight(0xffffff,4); key.position.set(-3,5,5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ebeff,5); rim.position.set(4,-2,1); scene.add(rim);
  const material = options => keep(new THREE.MeshPhysicalMaterial(options));
  const chrome = material({color:0xd7d8ff,metalness:.78,roughness:.22,clearcoat:1,clearcoatRoughness:.14,iridescence:.35});
  const yellow = material({color:0xf0ff65,roughness:.27,metalness:.12,clearcoat:.8});
  const pink = material({color:0xff7bb0,roughness:.3,metalness:.15,clearcoat:1});
  const white = material({color:0xffffff,roughness:.25});
  const black = material({color:0x121222,roughness:.2});
  const sphere = keep(new THREE.SphereGeometry(1,48,32));
  function mesh(geometry,mat,parent=mascot){const m=new THREE.Mesh(geometry,mat);parent.add(m);return m;}

  // Inflated five-petal character: a thought, an asterisk and a friendly face.
  const bodyGeometry=keep(new THREE.SphereGeometry(1,128,96));
  const positions=bodyGeometry.attributes.position;
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const planar=Math.hypot(x,y),angle=Math.atan2(y,x);
    const radius=1.45+.42*Math.cos(5*angle-Math.PI/2)*Math.pow(planar,2);
    positions.setXYZ(i,x*radius,y*radius,z*.68);
  }
  bodyGeometry.computeVertexNormals();mesh(bodyGeometry,chrome);
  const pupils=[];
  for(const side of [-1,1]) {
    const eye = mesh(sphere,white); eye.position.set(side*.43,.19,.59); eye.scale.set(.32,.4,.19);
    const pupil=mesh(sphere,black); pupil.position.set(side*.43,.2,.77); pupil.scale.set(.125,.18,.065); pupils.push(pupil);
  }
  const smile=mesh(keep(new THREE.TorusGeometry(.25,.045,8,32,Math.PI)),black);
  smile.rotation.z=Math.PI; smile.position.set(0,-.35,.65);
  const satellite = new THREE.Group(); root.add(satellite);
  const ring=mesh(keep(new THREE.TorusGeometry(.53,.18,16,52)),yellow,satellite);ring.position.set(2.05,1.45,.5);ring.rotation.x=.55;
  const cursorShape=new THREE.Shape();cursorShape.moveTo(0,.48);cursorShape.lineTo(.5,-.5);cursorShape.lineTo(.06,-.27);cursorShape.lineTo(-.25,-.7);cursorShape.lineTo(-.42,-.58);cursorShape.lineTo(-.12,-.17);cursorShape.lineTo(-.57,-.2);cursorShape.closePath();
  const cursor=mesh(keep(new THREE.ExtrudeGeometry(cursorShape,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:3,steps:1})),pink,satellite);
  cursor.position.set(-2.1,-1.1,.7);cursor.rotation.z=-.2;
  const knot=mesh(keep(new THREE.TorusKnotGeometry(.28,.1,70,10,2,3)),yellow,satellite);knot.position.set(1.9,-1.45,0);
  const particles=new THREE.Group();root.add(particles);
  for(let i=0;i<18;i++){const dot=mesh(keep(new THREE.OctahedronGeometry(.025+(i%3)*.013)),i%2?yellow:white,particles);const a=i/18*Math.PI*2;dot.position.set(Math.cos(a)*(2.3+(i%3)*.17),Math.sin(a)*2.2,(i%5)*.25-1);}

  // A live ASCII render pass. The toggle changes the actual 3D output into glyphs.
  const target=keep(new THREE.WebGLRenderTarget(1,1));
  const atlasCanvas=document.createElement('canvas');atlasCanvas.width=512;atlasCanvas.height=64;
  const ac=atlasCanvas.getContext('2d');ac.fillStyle='black';ac.fillRect(0,0,512,64);ac.fillStyle='white';ac.font='bold 52px monospace';ac.textAlign='center';ac.textBaseline='middle';
  [...' .:+*#%@'].forEach((c,i)=>ac.fillText(c,i*64+32,32));
  const atlas=keep(new THREE.CanvasTexture(atlasCanvas));atlas.minFilter=THREE.LinearFilter;atlas.magFilter=THREE.LinearFilter;
  const uniforms={tScene:{value:target.texture},tAtlas:{value:atlas},uResolution:{value:new THREE.Vector2(800,700)},uAscii:{value:0}};
  const postMaterial=keep(new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tScene; uniform sampler2D tAtlas; uniform vec2 uResolution; uniform float uAscii; varying vec2 vUv;
      void main(){vec4 source=texture2D(tScene,vUv);vec2 cell=vec2(9.,12.);vec2 grid=uResolution/cell;vec2 center=(floor(vUv*grid)+.5)/grid;vec4 sampleColor=texture2D(tScene,center);float light=dot(sampleColor.rgb,vec3(.299,.587,.114));float index=clamp(floor(light*7.),1.,7.);vec2 local=fract(vUv*grid);float glyph=texture2D(tAtlas,vec2((index+local.x)/8.,local.y)).r;vec3 color=mix(vec3(.68,.71,1.),vec3(.94,1.,.52),light);vec4 ascii=vec4(color,glyph*sampleColor.a);gl_FragColor=mix(source,ascii,uAscii);}`
  }));
  const postScene=new THREE.Scene();postScene.add(new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),postMaterial));
  const postCamera=new THREE.Camera();
  let active=true,visible=true,destroyed=false,raf=0,last=0,phase=0,scroll=0,ascii=0,asciiGoal=0,manualAscii;
  let pointerX=0,pointerY=0,drag=0,down=false,lastX=0;
  function resize(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();const size=new THREE.Vector2();renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);uniforms.uResolution.value.copy(size);render();}
  function render(){renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.clear();renderer.render(postScene,postCamera);}
  function update(){
    phase+=active ? 0.016 : 0;
    mascot.rotation.y=pointerX*.45+drag+Math.sin(phase*.5)*.12+scroll*.65;
    mascot.rotation.x=pointerY*.15+Math.sin(phase*.7)*.06+scroll*.22;
    mascot.rotation.z=Math.sin(phase*.65)*.07-scroll*.4;
    mascot.position.y=Math.sin(phase*1.3)*.09+scroll*.12;
    const size=1+scroll*.3;mascot.scale.setScalar(size);
    pupils.forEach((p,i)=>{p.position.x=(i===0?-.43:.43)+pointerX*.075;p.position.y=.2-pointerY*.055;});
    ring.rotation.y=phase*.45;ring.position.y=1.45+Math.sin(phase)*.12;
    cursor.rotation.y=Math.sin(phase*.65)*.3;cursor.position.y=-1.1+Math.cos(phase*.9)*.14;
    knot.rotation.set(phase*.3,phase*.35,0);particles.rotation.z=phase*.025;
    satellite.rotation.z=-scroll*.55;
    ascii+=(asciiGoal-ascii)*.08;uniforms.uAscii.value=ascii;
  }
  function tick(now){raf=0;if(destroyed||!active||!visible||document.hidden)return;if(now-last>25){last=now;update();render();}raf=requestAnimationFrame(tick);}
  function sync(){if(raf)cancelAnimationFrame(raf);raf=0;if(active&&visible&&!document.hidden&&!destroyed)raf=requestAnimationFrame(tick);else if(!destroyed){update();render();}}
  const pointermove=e=>{const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;if(down){drag+=(e.clientX-lastX)*.008;lastX=e.clientX;}};
  const pointerdown=e=>{if(e.pointerType==='mouse'){down=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging');}};
  const pointerup=()=>{down=false;canvas.classList.remove('is-dragging');};
  canvas.addEventListener('pointermove',pointermove,{passive:true});canvas.addEventListener('pointerdown',pointerdown);canvas.addEventListener('pointerup',pointerup);canvas.addEventListener('pointercancel',pointerup);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(host);
  const resizer=new ResizeObserver(resize);resizer.observe(host);
  document.addEventListener('visibilitychange',sync);
  const lost=e=>{e.preventDefault();active=false;sync();canvas.dispatchEvent(new CustomEvent('scene-unavailable'));};canvas.addEventListener('webglcontextlost',lost);
  resize();update();render();sync();canvas.dataset.renderer='three';
  return {
    setEnabled(value){active=value;sync();},
    setProgress(value){scroll=value;if(manualAscii===undefined)asciiGoal=Math.sin(value*Math.PI)*.95;if(!active){update();render();}},
    setAscii(value){manualAscii=value;asciiGoal=value;if(!active){ascii=value;uniforms.uAscii.value=value;render();}},
    destroy(){destroyed=true;if(raf)cancelAnimationFrame(raf);observer.disconnect();resizer.disconnect();document.removeEventListener('visibilitychange',sync);canvas.removeEventListener('pointermove',pointermove);canvas.removeEventListener('pointerdown',pointerdown);canvas.removeEventListener('pointerup',pointerup);canvas.removeEventListener('pointercancel',pointerup);canvas.removeEventListener('webglcontextlost',lost);resources.forEach(r=>r.dispose?.());renderer.dispose();}
  };
}
