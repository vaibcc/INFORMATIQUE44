/* Adapted from Lumen / Showroom, Nico Sutheimer, MIT. See LUMEN-LICENSE.txt. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export {THREE};
export const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mapClamp=(v,a,b,c,d)=>THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(v,a,b,c,d),Math.min(c,d),Math.max(c,d));
let stopped=false;
function fail(error){stopped=true;document.documentElement.dataset.scene='error';document.querySelector('.loader')?.classList.add('hidden');console.warn('Informatique 44: 3D indisponible',error);}
export function makeRenderer(opts={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',...opts});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(innerWidth,innerHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 renderer.domElement.className='bg';renderer.domElement.setAttribute('aria-hidden','true');document.body.prepend(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');});
 return renderer;
}
export function makeComposer(renderer,{msaa=true}={}){
 const size=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio();
 const target=new THREE.WebGLRenderTarget(Math.floor(size.x*ratio),Math.floor(size.y*ratio),{type:THREE.HalfFloatType,samples:msaa?4:0});
 return new EffectComposer(renderer,target);
}
export function attachLifecycle(renderer,scene,composer,extras=[]){
 addEventListener('pagehide',e=>{if(e.persisted)return;stopped=true;const g=new Set(),m=new Set(),t=new Set();const scan=s=>s.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});
 scan(scene);for(const x of extras){if(x?.isScene)scan(x);else if(typeof x==='function')x();else x?.dispose?.();}
 t.forEach(x=>x.dispose());m.forEach(x=>x.dispose());g.forEach(x=>x.dispose());composer.passes.forEach(x=>x.dispose?.());composer.dispose();renderer.dispose();
 });
}
export function loop(fn){
 let last=performance.now(),elapsed=0;
 function frame(now){if(stopped)return;if(document.hidden){last=now;requestAnimationFrame(frame);return;}const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;elapsed+=dt;
 try{fn(elapsed,dt);}catch(e){fail(e);return;}requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
export function onResize(cb){let queued=false;addEventListener('resize',()=>{if(queued||stopped)return;queued=true;requestAnimationFrame(()=>{queued=false;try{cb(innerWidth,innerHeight);}catch(e){fail(e);}});});}
export function loaderOverlay(){const el=document.querySelector('.loader');return {set:p=>{const fill=el?.querySelector('i');if(fill)fill.style.width=Math.round(p*100)+'%';},done:()=>el?.classList.add('hidden')};}
