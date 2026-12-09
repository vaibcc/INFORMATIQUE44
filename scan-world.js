import * as T from "three";
import {SparkRenderer,SplatMesh,SplatFileType} from "@sparkjsdev/spark";
const chapters=[["La maison connectée","Votre quotidien.","Plus simple.","Assistance informatique à domicile à Guérande et autour de Saint-Nazaire.","intervention"],["Assistance à domicile","Entrez.","On s’occupe de la suite.","Installation, configuration et accompagnement de vos équipements.","service-domicile"],["Internet et réseau","Restez","connecté.","Diagnostic de connexion, installation de box et optimisation du Wi-Fi.","service-wifi"],["Dépannage PC et Mac","Retrouvez","votre ordinateur.","Diagnostic, logiciels, imprimantes et optimisation de votre PC ou Mac.","service-ordinateur"],["Smartphones et tablettes","Tout reste","à portée de main.","Configuration, transfert de données et prise en main.","service-mobile"],["Matériel informatique","À la mesure","de vos besoins.","Diagnostic matériel, conseil et configuration des équipements.","service-materiel"],["Sécurité et sauvegarde","Protégez","ce qui compte.","Mises à jour, conseils de sécurité et sauvegarde de vos données.","service-securite"]];
const originalCapture="https://d28zzqy0iyovbz.cloudfront.net/fd9c8c0c/v1/meta.json";
const stairPositions=[[4.145434650203509,2.64,5.618529305867516],[4.0419070321625,2.64,5.232158975351888],[3.7830879870599796,3.4000000000000004,4.26623314906282],[3.6685083647750454,3.529,4.120979802833067],[3.7042853743165995,3.6580000000000004,3.9526622065167705],[3.7903243300887266,3.787,3.8036383636892754],[3.918203139631796,3.9160000000000004,3.6884957663967026],[4.075404134083675,4.045,3.6185053743076985],[4.24653938482368,4.174,3.6005183346516705],[4.414856981139976,4.303,3.6362953441932255],[4.563880823967471,4.432,3.7223342999653517],[4.679023421260044,4.561,3.85021310950842],[4.749013813349048,4.69,4.007414103960299],[4.994891906196443,5.42,4.925043638934914],[5.111360476492577,5.42,5.359710260764995]];
const angle=Math.PI/12,C=Math.cos(angle),S=Math.sin(angle),ground=2.49;
const world=(u,v,y=ground)=>new T.Vector3(C*u+S*v,y,-S*u+C*v);
const p=(u,v,lu,lv,chapter,y=ground,ly=y)=>({p:world(u,v,y),target:world(lu,lv,ly),chapter});
const route=[
p(-2.15,10.6,-2.15,7,0),p(-2.15,9.0,-2.15,6.8,0),p(-2.15,8.0,-2.15,6.6,1),p(-2.15,6.7,-.65,6.6,1),
p(-.65,6.7,-.65,3,2),p(-.65,4.3,-.65,1.8,2),p(-.65,2.3,-.65,-1.7,2),p(-.65,1.0,-2.4,-1.5,3),
p(-.65,-.65,-2.7,-1.6,3),p(-.65,.5,-.65,3,3),p(-.65,2.3,-.65,5,4),p(-.65,4.3,1.4,6.8,4),
p(-.65,6.7,2.55,6.6,4),p(1.0,6.7,2.55,6.5,4),p(2.55,6.7,2.55,5.1,5)
];
for(let i=0;i<stairPositions.length;i++){const pos=new T.Vector3(...stairPositions[i]),ahead=new T.Vector3(...stairPositions[Math.min(i+2,stairPositions.length-1)]);if(ahead.distanceTo(pos)<.02)ahead.add(world(0,1,0));route.push({p:pos,target:ahead,chapter:5});}
route.push(p(3.55,6.8,3.55,9.8,6,5.42,5.42),p(3.55,7.8,4.2,9.6,6,5.42,5.42));
const lookCam=new T.PerspectiveCamera(),lengths=[0];for(let i=0;i<route.length;i++){const r=route[i];lookCam.position.copy(r.p);lookCam.lookAt(r.target);r.q=lookCam.quaternion.clone();if(i)lengths.push(lengths[i-1]+r.p.distanceTo(route[i-1].p));}
const total=lengths.at(-1),first=chapters.map((_,c)=>lengths[route.findIndex(r=>r.chapter===c)]/total);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export async function start(root){
const $=s=>root.querySelector(s),stage=$("[data-stage]"),canvas=$("[data-world]"),status=$("[data-status]"),load=$("[data-load]"),next=$("[data-next]"),prev=$("[data-prev]"),dots=$("[data-dots]"),media=matchMedia("(prefers-reduced-motion: reduce)");
if(!canvas.getContext("webgl2"))throw new Error("WebGL2 required");
const mobile=matchMedia("(pointer:coarse)").matches||innerWidth<760,renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:mobile?"default":"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.15:1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x171b18);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.04,500),spark=new SparkRenderer({renderer});spark.lodSplatCount=mobile?400000:1100000;scene.add(spark);
const splat=new SplatMesh({url:originalCapture,fileType:SplatFileType.PCSOGS,lod:true,nonLod:false,raycastable:false,onProgress:event=>{if(event.lengthComputable){const v=Math.round(event.loaded/event.total*100);status.textContent="Chargement de la capture : "+v+" %";$("[data-progress]").style.width=v+"%";}}});
scene.add(splat);status.textContent="Préparation de la capture photographique 3D…";
let stopped=false,frame=0,active=-1,current=0,last=0,visible=true;
const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w<h?68:55;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
const ro=new ResizeObserver(resize);ro.observe(stage);resize();
function stop(){if(stopped)return;stopped=true;cancelAnimationFrame(frame);ro.disconnect();io?.disconnect();root.classList.remove("enhanced");load.hidden=false;load.disabled=false;next.hidden=prev.hidden=dots.hidden=true;$("[data-hint]").textContent="DÉCOUVREZ NOS SERVICES";status.textContent="Visite interrompue. Les informations et la réservation restent disponibles.";renderChapter(0);try{scene.remove(splat);splat.dispose();spark.dispose?.();renderer.dispose();}catch{}}
let io=null;canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();stop();},{once:true});
function renderChapter(i){if(i===active)return;active=i;const s=chapters[i];$("[data-label]").textContent=String(i+1).padStart(2,"0")+" / "+s[0];$("[data-heading]").replaceChildren(...s.slice(1,3).map(t=>{const el=document.createElement("span");el.textContent=t;return el}));$("[data-desc]").textContent=s[3];$("[data-service]").href="#"+s[4];$("[data-counter]").textContent=String(i+1).padStart(2,"0");$("[data-next-title]").textContent=i===chapters.length-1?"Revenir au début":chapters[i+1][0];root.querySelectorAll("[data-jump]").forEach((el,k)=>k===i?el.setAttribute("aria-current","true"):el.removeAttribute("aria-current"));}
function pose(progress){const distance=clamp(progress,0,1)*total;let i=0;while(i<route.length-2&&lengths[i+1]<distance)i++;const a=route[i],b=route[i+1],f=clamp((distance-lengths[i])/Math.max(.00001,lengths[i+1]-lengths[i]),0,1);camera.position.lerpVectors(a.p,b.p,f);camera.quaternion.copy(a.q).slerp(b.q,f*f*(3-2*f));renderChapter(f>.999?b.chapter:a.chapter);}
function scrollProgress(){const rect=root.getBoundingClientRect();return clamp(-rect.top/Math.max(1,root.offsetHeight-stage.offsetHeight),0,1);}
function tick(now){if(stopped)return;frame=requestAnimationFrame(tick);if(!visible||document.hidden){last=0;return;}const dt=last?Math.min(.1,(now-last)/1000):0;last=now;const target=scrollProgress();current=media.matches?target:current+(target-current)*(1-Math.exp(-7*dt));pose(current);$("[data-progress]").style.width=(current*100).toFixed(1)+"%";renderer.render(scene,camera);}
function jump(i){const idx=clamp(i,0,chapters.length-1),travel=root.offsetHeight-stage.offsetHeight,top=scrollY+root.getBoundingClientRect().top;scrollTo({top:top+travel*first[idx],behavior:media.matches?"instant":"smooth"});}
try{await splat.initialized;if(stopped)throw new Error("WebGL context lost");pose(0);renderer.render(scene,camera);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(stopped)throw new Error("WebGL context lost");}catch(error){stop();throw error;}
root.classList.add("enhanced");load.hidden=true;next.hidden=prev.hidden=dots.hidden=false;status.textContent="Défiler pour parcourir la maison";$("[data-hint]").textContent="DÉFILER POUR EXPLORER ↓";$("[data-progress]").style.width="0%";
next.addEventListener("click",()=>jump(active===chapters.length-1?0:active+1));prev.addEventListener("click",()=>jump(active===0?chapters.length-1:active-1));root.querySelectorAll("[data-jump]").forEach(b=>b.addEventListener("click",()=>jump(Number(b.dataset.jump))));
stage.addEventListener("keydown",ev=>{if(ev.target.closest("a,button")||ev.altKey||ev.ctrlKey||ev.metaKey)return;if(["ArrowRight","ArrowDown","PageDown"].includes(ev.key)&&active<chapters.length-1){ev.preventDefault();jump(active+1)}else if(["ArrowLeft","ArrowUp","PageUp"].includes(ev.key)&&active>0){ev.preventDefault();jump(active-1)}});
io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;});io.observe(stage);frame=requestAnimationFrame(tick);
}
