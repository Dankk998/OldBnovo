import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBurger } from './burger3d.js';

export class BurgerViewer{
  constructor(canvas){
    this.canvas=canvas;
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
    r.setPixelRatio(Math.min(devicePixelRatio,2)); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
    r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.05;
    const s=this.scene=new THREE.Scene();
    const pm=new THREE.PMREMGenerator(r); s.environment=pm.fromScene(new RoomEnvironment(),.04).texture; s.environmentIntensity=.55;
    const key=new THREE.DirectionalLight(0xfff1dd,2.2); key.position.set(3,6,4); key.castShadow=true; key.shadow.mapSize.set(1024,1024);
    Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:15}); key.shadow.bias=-.0004; s.add(key);
    const rim=new THREE.DirectionalLight(0xffa24a,1.2); rim.position.set(-4,2,-3); s.add(rim);
    const ground=new THREE.Mesh(new THREE.CircleGeometry(4,48),new THREE.ShadowMaterial({opacity:.35})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; s.add(ground); this.ground=ground;
    this.cam=new THREE.PerspectiveCamera(32,1,.1,50); this.cam.position.set(4.6,3.3,6.2);
    const c=this.controls=new OrbitControls(this.cam,canvas); c.enablePan=false; c.enableDamping=true; c.minDistance=5; c.maxDistance=11; c.maxPolarAngle=Math.PI*.52; c.autoRotate=true; c.autoRotateSpeed=1.6;
    let t; c.addEventListener('start',()=>{ c.autoRotate=false; clearTimeout(t); }); c.addEventListener('end',()=>{ t=setTimeout(()=>c.autoRotate=true,3500); });
    this.burger=null; this.explode=0; this.explodeTarget=0; this.visible=true;
    new ResizeObserver(()=>this.resize()).observe(canvas.parentElement); this.resize();
    new IntersectionObserver(e=>{ this.visible=e[0].isIntersecting; }).observe(canvas);
    this.clock=new THREE.Clock(); this.loop=this.loop.bind(this); r.setAnimationLoop(this.loop);
  }
  resize(){ const p=this.canvas.parentElement,w=p.clientWidth,h=p.clientHeight; if(!w||!h) return; this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); }
  set(layerIds){
    const old=new Set(this.burger?this.burger.userData.inner.children.map(c=>c.userData.key):[]);
    if(this.burger) this.scene.remove(this.burger);
    const b=this.burger=buildBurger(layerIds); this.scene.add(b);
    b.userData.inner.children.forEach(ch=>{ if(old.size && !old.has(ch.userData.key)) ch.userData.drop=1.4; });
    this.ground.position.y=-b.userData.height/2-.02;
    this.controls.target.set(0,0,0);
  }
  setExplode(on){ this.explodeTarget=on?1:0; }
  loop(){
    if(!this.visible) return; const dt=Math.min(this.clock.getDelta(),.05);
    this.explode+=(this.explodeTarget-this.explode)*Math.min(1,dt*7);
    if(this.burger){ const ch=this.burger.userData.inner.children; const n=ch.length;
      ch.forEach((c,i)=>{ const u=c.userData; const d=u.drop||0; if(d>0) u.drop=Math.max(0,d-dt*3.2); const e=(u.drop||0)**2; c.position.y=u.baseY+i*.34*this.explode+e; });
      const tot=this.burger.userData.height+n*.34*this.explode; this.ground.position.y=-this.burger.userData.height/2-.02;
      this.burger.userData.inner.position.y=-this.burger.userData.height/2;
      const z=Math.min(1,2.9/tot); this.cam.zoom+=(z-this.cam.zoom)*Math.min(1,dt*8); this.cam.updateProjectionMatrix(); }
    this.controls.update(); this.r.render(this.scene,this.cam);
  }
}
