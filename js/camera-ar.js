// "AR" simples e universal: câmera do celular ao fundo + hambúrguer 3D por cima.
// Arraste com 1 dedo para mover, pince com 2 dedos para mudar o tamanho. Não depende de ARCore.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBurger } from './burger3d.js';

export async function openCameraAR(layerIds, title){
  const ov=document.createElement('div'); ov.className='camar';
  ov.innerHTML=`<video playsinline muted autoplay></video><canvas></canvas>
  <div class="camar-top"><b>${title}</b><button type="button" class="chip" id="camar-x">Fechar</button></div>
  <div class="camar-msg" id="camar-msg">Abrindo a câmera…</div>
  <div class="camar-bot">Arraste para mover · pince com 2 dedos para ajustar o tamanho (um hambúrguer real tem uns 11 cm)<br><button type="button" class="chip" id="camar-r" aria-pressed="true">Girar</button></div>`;
  document.body.appendChild(ov); document.body.style.overflow='hidden';
  const video=ov.querySelector('video'), cv=ov.querySelector('canvas'), msg=ov.querySelector('#camar-msg');
  let stream=null, raf=0, r=null;
  const close=()=>{ cancelAnimationFrame(raf); if(stream) stream.getTracks().forEach(t=>t.stop()); if(r){ r.dispose(); } ov.remove(); document.body.style.overflow=''; };
  ov.querySelector('#camar-x').onclick=close;
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    video.srcObject=stream; await video.play().catch(()=>{}); msg.hidden=true;
  }catch(e){ msg.textContent='Não consegui abrir a câmera. Permita o acesso à câmera no navegador e tente de novo.'; return; }
  r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}); r.setPixelRatio(Math.min(devicePixelRatio,2)); r.toneMapping=THREE.ACESFilmicToneMapping;
  const s=new THREE.Scene(); const pm=new THREE.PMREMGenerator(r); s.environment=pm.fromScene(new RoomEnvironment(),.04).texture; s.environmentIntensity=.8;
  const d=new THREE.DirectionalLight(0xffffff,2); d.position.set(2,5,3); s.add(d);
  const cam=new THREE.PerspectiveCamera(50,1,.1,50); cam.position.set(0,2.2,7.5); cam.lookAt(0,0,0);
  const b=buildBurger(layerIds); const g=new THREE.Group(); g.add(b); s.add(g); g.rotation.x=.38; let sc=.9; g.scale.setScalar(sc); let spin=true;
  const resize=()=>{ const w=ov.clientWidth,h=ov.clientHeight; r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }; resize(); addEventListener('resize',resize);
  const unit=()=>{ const h=2*Math.tan(THREE.MathUtils.degToRad(25))*7.5; return h/ov.clientHeight; }; // unidades por pixel
  const P=new Map(); let last=0;
  cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===2){ const [a,c]=[...P.values()]; last=Math.hypot(a[0]-c[0],a[1]-c[1]); } });
  cv.addEventListener('pointermove',e=>{ if(!P.has(e.pointerId)) return; const o=P.get(e.pointerId); P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===1){ const u=unit(); g.position.x+=(e.clientX-o[0])*u; g.position.y-=(e.clientY-o[1])*u; }
    else if(P.size===2){ const [a,c]=[...P.values()]; const dist=Math.hypot(a[0]-c[0],a[1]-c[1]); if(last){ sc=Math.min(3,Math.max(.25,sc*dist/last)); g.scale.setScalar(sc); } last=dist; } });
  const up=e=>{ P.delete(e.pointerId); last=0; }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  const rb=ov.querySelector('#camar-r'); rb.onclick=()=>{ spin=!spin; rb.setAttribute('aria-pressed',spin); };
  const loop=()=>{ if(spin) b.rotation.y+=.012; r.render(s,cam); raf=requestAnimationFrame(loop); }; loop();
}
