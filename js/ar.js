// Realidade aumentada: Android = Scene Viewer (arquivo .glb em https), iPhone/iPad = AR Quick Look (arquivo .usdz).
export function arSupport(){
  const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), android=/Android/.test(ua);
  return ios?'ios':android?'android':'none';
}
export function openAR(id,title){
  const kind=arSupport();
  if(kind==='ios'){
    const a=document.createElement('a'); a.rel='ar'; a.href=new URL(`models/${id}.usdz`,location.href).href; a.appendChild(document.createElement('img')); a.style.display='none'; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),1500); return true;
  }
  if(kind==='android'){
    const glb=new URL(`models/${id}.glb`,location.href).href;
    const fb=encodeURIComponent("https://play.google.com/store/apps/details?id=com.google.ar.core");
    location.href=`intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(glb)}&mode=ar_preferred&title=${encodeURIComponent(title)}&resizable=false#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${fb};end;`;
    return true;
  }
  return false;
}

// iPhone: o AR Quick Look só abre com toque direto em <a rel="ar"> que tenha uma <img> dentro.
export function iosPatch(btn,id){
  if(arSupport()!=='ios') return;
  const a=document.createElement('a'); a.rel='ar'; a.href=new URL(`models/${id}.usdz`,location.href).href; a.className=btn.className; a.id=btn.id; a.textContent=btn.textContent;
  const img=document.createElement('img'); img.alt=''; img.width=1; img.height=1; img.style.cssText='position:absolute;opacity:0;width:1px;height:1px'; a.style.position='relative'; a.appendChild(img);
  btn.replaceWith(a);
}
