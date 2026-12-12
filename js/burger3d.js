// Hambúrguer 3D procedural (sem imagens): cada ingrediente é uma geometria simples do three.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI*2;
function rand(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const MC = {};
function mat(c,r=.75,m=0){ const k=c+'_'+r+'_'+m; return MC[k] || (MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide})); }
function mesh(g,m){ const x=new THREE.Mesh(g,m); x.castShadow=true; x.receiveShadow=true; return x; }

function blobDisc(r,h,amp,seed,jit=0){
  const g=new THREE.CylinderGeometry(r,r,h,64,2); const p=g.attributes.position; const R=rand(seed); const ph=[R()*6,R()*6,R()*6];
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i); const a=Math.atan2(z,x), rr=Math.hypot(x,z);
    if(rr>1e-4){ const k=1+amp*(Math.sin(5*a+ph[0])+.6*Math.sin(11*a+ph[1])+.35*Math.sin(23*a+ph[2])); x*=k; z*=k; }
    if(jit && y>0) y+=jit*Math.sin(x*9+ph[0])*Math.cos(z*7+ph[1]);
    p.setXYZ(i,x,y,z);
  }
  g.translate(0,h/2,0); g.computeVertexNormals(); return g;
}
function wavyBox(len,t,w,amp,phase){
  const g=new THREE.BoxGeometry(len,t,w,28,1,1); const p=g.attributes.position;
  for(let i=0;i<p.count;i++){ const x=p.getX(i); p.setY(i,p.getY(i)+amp*Math.sin(x*3.2+phase)+amp); }
  g.computeVertexNormals(); return g;
}
function scatter(R,rmax){ for(;;){ const x=(R()*2-1)*rmax,z=(R()*2-1)*rmax; if(x*x+z*z<=rmax*rmax) return [x,z]; } }

const B = {};
B.bunBottom = ()=>{
  const pts=[[0,0],[1.0,0],[1.16,.06],[1.23,.16],[1.21,.28],[1.15,.34],[0,.34]].map(p=>new THREE.Vector2(p[0],p[1]));
  return {o:mesh(new THREE.LatheGeometry(pts,64),mat(0xD99A4B,.8)),h:.34};
};
B.bunTop = ()=>{
  const pts=[[0,0],[1.1,0],[1.24,.05]]; for(let i=1;i<=16;i++){ const a=i/16*Math.PI/2; pts.push([1.26*Math.cos(a)+(i===16?0:0), .06+.8*Math.sin(a)]); }
  const g=new THREE.Group(); g.add(mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),64),mat(0xE0A24F,.7)));
  const R=rand(7), geos=[], d=new THREE.Object3D();
  for(let i=0;i<34;i++){
    const a=.12+R()*1.2, th=R()*TAU; const r=1.26*Math.cos(a)*.99, y=.06+.8*Math.sin(a)*.99;
    d.position.set(r*Math.cos(th),y,r*Math.sin(th)); d.lookAt(d.position.x*2,y*1.4+.2,d.position.z*2); d.rotateZ(R()*TAU); d.scale.set(1,.5,.35); d.updateMatrix();
    const s=new THREE.SphereGeometry(.07,8,6); s.applyMatrix4(d.matrix); geos.push(s);
  }
  g.add(mesh(mergeGeometries(geos),mat(0xF6E7BE,.6)));
  return {o:g,h:.86};
};
B.patty = ()=>({o:mesh(blobDisc(1.1,.2,.035,11,.012),mat(0x5A3521,.9)),h:.2});
B.frango = ()=>({o:mesh(blobDisc(1.12,.28,.05,5,.03),mat(0xD08A2E,.9)),h:.28});
function slab(color){ return ()=>{
  const g=new THREE.BoxGeometry(2.0,.05,2.0,14,1,14); const p=g.attributes.position;
  for(let i=0;i<p.count;i++){ const x=p.getX(i),z=p.getZ(i); const d=Math.max(0,(Math.hypot(x,z)-1.0)/.41); p.setY(i,p.getY(i)+.025-.2*Math.pow(d,1.6)); }
  g.computeVertexNormals(); const m=mesh(g,mat(color,.45)); m.rotation.y=Math.PI/4+.1; return {o:m,h:.05};
};}
B.cheddar = slab(0xF2A81D); B.mucarela = slab(0xF5E6B0);
B.coalho = ()=>{ const g=new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(1.05,1.05,.1,48).translate(0,.05,0),mat(0xE6BE5E,.6)));
  for(let i=-1;i<=1;i++){ const b=mesh(new THREE.BoxGeometry(1.7,.006,.08),mat(0x8A5A1E,.8)); b.position.set(0,.103,i*.4); b.rotation.y=.7; g.add(b);} return {o:g,h:.1}; };
B.bacon = ()=>{ const g=new THREE.Group(); const ang=[-.55,.1,.65], off=[-.4,0,.4];
  for(let i=0;i<3;i++){ const s=new THREE.Group(); const a=mesh(wavyBox(2.1,.03,.3,.025,i*1.7),mat(0xB23A2F,.6)); const f1=mesh(wavyBox(2.1,.034,.07,.025,i*1.7),mat(0xE9B9A3,.6)); f1.position.z=.08; const f2=f1.clone(); f2.position.z=-.08; s.add(a,f1,f2); s.rotation.y=ang[i]; s.position.set(off[i]*.7,0,off[i]); g.add(s); }
  return {o:g,h:.1}; };
B.bacon_cubos = ()=>{ const g=new THREE.Group(), R=rand(21); for(let i=0;i<24;i++){ const [x,z]=scatter(R,.98); const s=.15+R()*.1; const c=mesh(new THREE.BoxGeometry(s,s*.7,s*1.2),mat(i%3?0xA33A2E:0xC85A44,.6)); c.position.set(x,.07+(R()<.3?.07:0),z); c.rotation.set(R()*.5,R()*TAU,R()*.5); g.add(c);} return {o:g,h:.2}; };
B.alface = ()=>{ const g=new THREE.Group();
  for(let k=0;k<2;k++){ const pts=[[0,0],[.5,.0],[1.0,.03],[1.3-k*.08,.05]].map(p=>new THREE.Vector2(p[0],p[1])); const ge=new THREE.LatheGeometry(pts,96); const p=ge.attributes.position;
    for(let i=0;i<p.count;i++){ let x=p.getX(i),y=p.getY(i),z=p.getZ(i); const a=Math.atan2(z,x), r=Math.hypot(x,z); const n=r/1.3; y+=.07*Math.sin(a*(13+k*3)+k)*n*n; const kk=1+.04*Math.sin(a*9); p.setXYZ(i,x*kk,y,z*kk); }
    ge.computeVertexNormals(); const m=mesh(ge,mat(k?0x8BD04E:0x6FBF3F,.6)); m.rotation.y=k*1.3; m.position.y=k*.04; g.add(m); }
  return {o:g,h:.14}; };
B.tomate = ()=>{ const g=new THREE.Group(); [[-.45,.22],[.47,-.2]].forEach(([x,z])=>{ const a=mesh(new THREE.CylinderGeometry(.72,.72,.1,40).translate(0,.05,0),mat(0xD6382A,.4)); const b=mesh(new THREE.CylinderGeometry(.56,.56,.104,40).translate(0,.052,0),mat(0xE8573F,.35)); const c=new THREE.Group(); c.add(a,b); c.position.set(x,0,z); g.add(c); }); return {o:g,h:.1}; };
B.cebola_roxa = ()=>{ const g=new THREE.Group(); [[.95,0,0,0x9B4A9E],[.7,.12,.05,0xC48AC6],[.45,-.1,.12,0x9B4A9E]].forEach(([r,x,z,c])=>{ const t=mesh(new THREE.TorusGeometry(r,.05,8,40),mat(c,.5)); t.rotation.x=Math.PI/2; t.scale.set(1,1,.6); t.position.set(x,.04,z); g.add(t); }); return {o:g,h:.1}; };
function onion(color,seed){ return ()=>{ const g=new THREE.Group(), R=rand(seed); for(let i=0;i<20;i++){ const [x,z]=scatter(R,.95); const s=mesh(new THREE.SphereGeometry(.2,10,6),mat(color,.4)); s.scale.set(1+R()*.5,.35,.7+R()*.4); s.position.set(x,.06+R()*.05,z); s.rotation.y=R()*TAU; g.add(s);} return {o:g,h:.15}; }; }
B.cebola_caramelizada = onion(0x7B4A1A,31); B.cebola_chapa = onion(0xC8924A,32);
function sauce(color,h=.06,seed=3){ return ()=>({o:mesh(blobDisc(1.03,h,.06,seed),mat(color,.3)),h}); }
B.mayo_casa=sauce(0xF2E6C4); B.mayo_cream=sauce(0xF8F4EA,.06,4); B.mayo_sriracha=sauce(0xF08A3C,.06,5); B.molho_especial=sauce(0xEFA27F,.06,6); B.aioli=sauce(0xEADB93,.06,8); B.creme_cheddar=sauce(0xF5A623,.1,9); B.fondue=sauce(0xF5E6A0,.07,10);
B.rucula = ()=>{ const g=new THREE.Group(), R=rand(41); for(let i=0;i<12;i++){ const [x,z]=scatter(R,.85); const l=mesh(new THREE.SphereGeometry(1,10,6),mat(0x2E7D32,.6)); l.scale.set(.42,.03,.15); l.position.set(x,.05+R()*.05,z); l.rotation.set((R()-.5)*.6,R()*TAU,(R()-.5)*.6); g.add(l);} return {o:g,h:.14}; };
B.banana = ()=>{ const g=new THREE.Group(); for(let i=0;i<4;i++){ const a=i/4*TAU+.4; const s=new THREE.Group(); s.add(mesh(new THREE.CylinderGeometry(.33,.33,.07,24).translate(0,.035,0),mat(0xA9691F,.6))); s.add(mesh(new THREE.CylinderGeometry(.27,.27,.078,24).translate(0,.039,0),mat(0xE9B83C,.5))); s.position.set(.5*Math.cos(a),0,.5*Math.sin(a)); g.add(s);} return {o:g,h:.09}; };
B.geleia = ()=>{ const g=new THREE.Group(), R=rand(51); for(let i=0;i<8;i++){ const [x,z]=scatter(R,.9); const s=mesh(new THREE.SphereGeometry(.17,12,8),mat(0x8E1230,.2)); s.scale.set(1.2,.4,1); s.position.set(x,.04,z); g.add(s);} return {o:g,h:.08}; };
B.chips = ()=>{ const g=new THREE.Group(), R=rand(61); for(let i=0;i<9;i++){ const [x,z]=scatter(R,.85); const c=mesh(blobDisc(.34,.025,.12,i+70),mat(0xE7CB86,.7)); c.position.set(x,.02+R()*.05,z); c.rotation.set((R()-.5)*.35,R()*TAU,(R()-.5)*.35); g.add(c);} return {o:g,h:.1}; };
B.cupim = ()=>{ const g=new THREE.Group(), R=rand(71); for(let i=0;i<44;i++){ const [x,z]=scatter(R,.95); const l=.35+R()*.3; const c=mesh(new THREE.CylinderGeometry(.05,.05,l,6),mat(i%3?0x6A2C1C:0x3E1B10,.7)); c.position.set(x,.05+R()*.12,z); c.rotation.set((R()-.5)*.4,R()*TAU,Math.PI/2+(R()-.5)*.4); g.add(c);} return {o:g,h:.22}; };

export function hasLayer(id){ return !!B[id]; }

// monta o hambúrguer; filhos = camadas (userData.layerId, baseY, h). Centralizado verticalmente.
export function buildBurger(layerIds){
  const root=new THREE.Group(); root.name='burger';
  let y=0; const add=(key,id)=>{ const r=B[key](); const g=new THREE.Group(); g.add(r.o); g.position.y=y; g.userData={layerId:id,baseY:y,h:r.h}; g.name=id; root.add(g); y+=r.h; };
  add('bunBottom','pao_baixo');
  const seen={};
  layerIds.forEach(id=>{ seen[id]=(seen[id]||0)+1; add(id,id); root.children[root.children.length-1].userData.key=id+'#'+seen[id]; });
  add('bunTop','pao_cima');
  root.children[0].userData.key='pao_baixo'; root.children[root.children.length-1].userData.key='pao_cima';
  root.userData.height=y;
  const outer=new THREE.Group(); outer.name='burger_centered'; root.position.y=-y/2; outer.add(root); outer.userData={height:y,inner:root};
  return outer;
}
