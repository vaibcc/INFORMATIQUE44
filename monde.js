import * as T from './vendor/three.module.min.js';
const root=document.querySelector('[data-journey]'), canvas=document.querySelector('[data-world]');
const media=matchMedia('(prefers-reduced-motion: reduce)'), S=[["Assistance à domicile","Entrez dans","vos services.","Une aide informatique chez vous.","Installation, configuration et accompagnement."],["Internet et Wi-Fi","Reconnectez","votre maison.","Box, réseau et couverture Wi-Fi.","Diagnostic de connexion et configuration de votre réseau."],["Dépannage PC et Mac","Retrouvez","votre ordinateur.","Diagnostic et optimisation.","Aide au diagnostic, logiciels, imprimantes et entretien."],["Smartphones et tablettes","Gardez le lien.","Sans complication.","Configuration et prise en main.","Configuration, transfert et sauvegarde des données."],["Matériel informatique","Un ordinateur","à votre mesure.","Conseil et configuration.","Diagnostic matériel et conseil sur les composants."],["Sécurité et sauvegarde","Protégez","ce qui compte.","Vos données, mieux protégées.","Conseils de sécurité, mises à jour et sauvegardes."]];
const mod=(n,m)=>((n%m)+m)%m, $=s=>root.querySelector(s), reduced=()=>media.matches||navigator.connection?.saveData;
let active=0,shown=0,timer=0,paused=!!reduced(),motion=null;
function chapter(id,immediate=false){if(id===active&&!immediate)return;active=id;const n=mod(id+1,S.length),c=S[id];$('[data-next-title]').textContent=S[n][0];$('[data-next-desc]').textContent=S[n][3];$('[data-icon]').textContent=String(n+1).padStart(2,'0');root.querySelectorAll('[data-chapter]').forEach((el,i)=>i===id?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current'));clearTimeout(timer);const copy=$('.tour-copy');const swap=()=>{shown=id;$('[data-label]').textContent=String(id+1).padStart(2,'0')+' · '+c[0];$('[data-heading]').replaceChildren(...c.slice(1,3).map(line=>{const el=document.createElement('span');el.textContent=line;return el;}));$('[data-desc]').textContent=c[3]+' Guérande et alentours.';copy.classList.remove('is-changing');};if(immediate||reduced()){swap();return;}if(shown===id){copy.classList.remove('is-changing');return;}copy.classList.add('is-changing');timer=setTimeout(swap,200);}
function pause(v){paused=v;const b=$('[data-pause]');b.textContent=v?'▶':'Ⅱ';b.setAttribute('aria-label',v?'Reprendre l’animation':'Mettre l’animation en pause');}
function hideHint(){$('.tour-hint').classList.add('is-hidden');}
function select(id){hideHint();if(motion)motion.go(id);else chapter(id,true);}
$('[data-next]').addEventListener('click',()=>select(mod(active+1,S.length)));root.querySelectorAll('[data-chapter]').forEach(el=>el.addEventListener('click',()=>select(Number(el.dataset.chapter))));
$('[data-pause]').addEventListener('click',()=>{pause(!paused);motion?.stop();hideHint();});media.addEventListener('change',()=>{pause(!!reduced());motion?.stop();});
pause(paused);chapter(0,true);
function init(){if(navigator.connection?.saveData){pause(true);return;}try{start();}catch(e){console.warn('Visite 3D indisponible',e);root.removeAttribute('data-world-ready');pause(true);}}
if('requestIdleCallback' in window)requestIdleCallback(init,{timeout:850});else setTimeout(init,100);
function batchStatic(scene){
 scene.updateMatrixWorld(true);
 const bundles=new Map();
 scene.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!Array.isArray(o.material)&&o.geometry.attributes.uv&&o.geometry.attributes.normal){
  if(!bundles.has(o.material))bundles.set(o.material,[]);bundles.get(o.material).push(o);
 }});
 for(const [material,items] of bundles){
  if(items.length<2)continue;
  const count=items.reduce((c,m)=>c+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
  const a={position:new Float32Array(count*3),normal:new Float32Array(count*3),uv:new Float32Array(count*2)};
  let offset=0;
  for(const item of items){
   const geom=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
   geom.applyMatrix4(item.matrixWorld);
   for(const [key,arr] of Object.entries(a)){const attr=geom.attributes[key];arr.set(attr.array,offset*attr.itemSize);}
   offset+=geom.attributes.position.count;
   geom.dispose();item.removeFromParent();
  }
  const geo=new T.BufferGeometry();
  for(const [key,arr] of Object.entries(a))geo.setAttribute(key,new T.BufferAttribute(arr,key==='uv'?2:3));
  geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 }
}
function start() {
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'default',preserveDrawingBuffer:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.04;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene();s.background=new T.Color('#c7dce5');s.fog=new T.FogExp2('#c7dce5',.014);
 const cam=new T.PerspectiveCamera(54,1,.04,110);
 let seed=81237; const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function tex(size,paint){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');paint(x,size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
 function speck(x,n,b,a=14){const im=x.createImageData(n,n);for(let i=0;i<im.data.length;i+=4){const d=(r()-.5)*a;im.data[i]=b[0]+d;im.data[i+1]=b[1]+d;im.data[i+2]=b[2]+d;im.data[i+3]=255;}x.putImageData(im,0,0);}
 const plaster=tex(256,(x,n)=>{speck(x,n,[230,220,203],26); for(let i=0;i<1300;i++){x.fillStyle=r()<.5?'#5d4b1420':'#ffffff53';x.fillRect(r()*n,r()*n,r()*3,1);}});
 const grass=tex(256,(x,n)=>{speck(x,n,[87,108,61],66);for(let i=0;i<6000;i++){x.fillStyle=['#35482960','#b7ab5670','#546a3760','#21321940'][i%4];x.fillRect(r()*n,r()*n,1+r()*3,1);}});grass.repeat.set(28,38);
 const stone=tex(256,(x,n)=>{speck(x,n,[196,186,164],31);for(let i=0;i<850;i++){x.fillStyle=i%2?'#f7f1cc24':'#84705e25';x.beginPath();x.ellipse(r()*n,r()*n,1+r()*5,1+r()*2,r()*7,0,7);x.fill();}});
 const gravel=tex(256,(x,n)=>{speck(x,n,[146,139,123],83);for(let i=0;i<4800;i++){x.fillStyle=i%2?'#ede7d079':'#59574b65';x.beginPath();x.ellipse(r()*n,r()*n,1+r()*3,1+r()*1.8,r()*7,0,7);x.fill();}});gravel.repeat.set(7,12);
 const slate=tex(512,(x,n)=>{speck(x,n,[58,67,73],24);for(let j=0;j<20;j++)for(let i=-1;i<14;i++){const X=i*38+(j%2)*19,Y=j*26;x.fillStyle='rgba('+[70+40*r(),74+30*r(),86+32*r()].map(Math.floor)+',.36)';x.fillRect(X+1,Y+1,36,25);x.fillStyle='#0613228c';x.fillRect(X,Y+23,37,2);x.fillRect(X,Y,1,25);x.fillStyle='#d3dae25c';x.fillRect(X+1,Y+25,36,1);}});slate.repeat.set(1,2.4);
 const oak=tex(256,(x,n)=>{speck(x,n,[176,138,99],20);for(let i=0;i<900;i++){const y=r()*n;x.strokeStyle=i%2?'#7b54234c':'#f3d9a24a';x.lineWidth=r()*1.2+.2;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(95,y+r()*9,170,y-r()*10,n,y);x.stroke();}});
 const board=tex(512,(x,n)=>{speck(x,n,[208,172,132],19);for(let j=0;j<12;j++){const y=j*n/12;x.fillStyle=j%2?'#34211639':'#fbdeae4b';x.fillRect(0,y,n,n/12);x.fillStyle='#52372188';x.fillRect(0,y,n,1);for(let i=0;i<140;i++){x.strokeStyle=i%2?'#54362143':'#fff3c03b';const k=y+r()*n/12;x.beginPath();x.moveTo(0,k);x.bezierCurveTo(170,k+r()*5,300,k-r()*4,n,k);x.stroke();}}});board.repeat.set(3.2,3.8);
 const linen=tex(128,(x,n)=>{speck(x,n,[204,197,173],48);for(let i=0;i<n;i+=3){x.fillStyle='#534d4032';x.fillRect(i,0,1,n);x.fillRect(0,i,n,1);}});linen.repeat.set(2,2);
 const mat=(c,map=null,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color:c,map,roughness,metalness});
 const cream=mat('#fff6de',plaster), white=mat('#fffdf3'), oakM=mat('#fff1db',oak),darkOak=mat('#85634f',oak), trim=mat('#252c2b',null,.51,.15), roof=mat('#f3f5ff',slate), lawn=mat('#ecf3cc',grass), stoneM=mat('#fff8e9',stone), gravelM=mat('#fff5df',gravel), floorM=mat('#fff5e3',board), cloth=mat('#fff8e5',linen), sage=mat('#7e845d',linen), grey=mat('#cfd0c8',null,.35,.32), black=mat('#1e2526',null,.47,.23);
 const glass=new T.MeshPhysicalMaterial({color:'#b6cbd2',transparent:true,opacity:.18,roughness:.2,metalness:.18,side:T.DoubleSide,depthWrite:false});
 const geos=new Map(), B=(w,h,d,x,y,z,m,p=s)=>{const key=[w,h,d].join();if(!geos.has(key))geos.set(key,new T.BoxGeometry(w,h,d));const o=new T.Mesh(geos.get(key),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
 const M=(g,m,x,y,z,p=s)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
 const cyl=(a,b,h,x,y,z,m,p=s,n=16)=>M(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
 const sphere=(a,b,c,x,y,z,m,p=s)=>{const o=M(new T.SphereGeometry(1,15,9),m,x,y,z,p);o.scale.set(a,b,c);return o;};
 const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);s.add(g);return g;};
 s.add(new T.HemisphereLight('#e8e1d3','#bc9571',1.85));
 const sun=new T.DirectionalLight('#ffe3b5',3.45);
 sun.position.set(-11,14,9);sun.target.position.set(0,.5,2);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-14,right:14,top:15,bottom:-13,near:.5,far:48});sun.shadow.bias=-.0002;sun.shadow.normalBias=.023;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;s.add(sun,sun.target);
 const roomLight=new T.PointLight('#fff1d2',21,9,2);roomLight.position.set(1.7,2.55,-1.7);s.add(roomLight);
 const frontLight=new T.PointLight('#fff5db',11,9,2);frontLight.position.set(-2.2,2.5,2.5);s.add(frontLight);
 B(140,.12,140,0,-.08,0,lawn);
 B(3,.09,13.8,4.35,.02,11.7,gravelM);
 B(31,.07,5.6,0,.01,17.8,mat('#999892',gravel));
 B(31,.07,1.15,0,.019,20.87,stoneM);
 for(let k=0;k<19;k++)for(let i=0;i<2;i++)B(.88,.09,.65,(i-.5)*.903,.025,5.75+k*.675,stoneM);
 // Courtyard, a real-sized gate and a house with a front gable.
 for(const x of [-1.25,1.25]){B(.28,1.45,.31,x,.72,14.7,stoneM);B(.34,.08,.37,x,1.48,14.7,stoneM);B(.07,1.06,1.06,x,0.65,14.05,trim);for(let i=0;i<10;i++)B(.065,.95,.032,x,.66,13.55+i*.105,trim);}
 B(5,.56,.27,-3.9,.27,14.7,stoneM);B(5.4,.56,.27,4.11,.27,14.7,stoneM);
 B(11,.18,10.6,0,.01,.1,stoneM);B(10.65,.05,10.3,0,.1,.1,floorM);
 const wall=(w,h,d,x,y,z,material=cream)=>B(w,h,d,x,y,z,material);
 const fw=5.35,F=5.28, H=3.12;
 wall(11,H,.21,0,H/2,-5.22);wall(.22,H,10.55,-fw,H/2,0);
 wall(.22,H,2.6,fw,H/2,3.93);wall(.22,H,3,fw,H/2,-3.80);wall(.22,.85,4,fw,.425,.65);wall(.22,.65,4,fw,2.80,.65);
 function front(a,b,y,h){return wall(b-a,h,.24,(a+b)/2,y+h/2,F);}
 front(-5.4,-4.76,0,H);front(-2.78,-.77,0,H);front(.77,2.1,0,H);front(4.53,5.4,0,H);
 for(const [a,b] of [[-4.76,-2.78],[2.1,4.53]]){front(a,b,0,.69);front(a,b,2.39,.73);}
 front(-.77,.77,2.36,.76);
 for(const x of [-5.0,-2.62,1.91,4.75]){
  B(.142,1.68,.084,x,1.54,5.46,oakM);
  B(.13,.027,.093,x,2.18,5.49,darkOak);B(.13,.027,.093,x,.95,5.49,darkOak);
  for(let n=0;n<21;n++)B(.123,.020,.008,x,.79+n*.076,5.507,darkOak);
 }
 const gable=new T.Shape();gable.moveTo(-5.48,3.08);gable.lineTo(5.48,3.08);gable.lineTo(0,5.61);gable.closePath();const g=new T.ShapeGeometry(gable);M(g,cream,0,0,5.4);const rear=M(g,cream,0,0,-5.37);rear.material=cream.clone();rear.material.side=T.DoubleSide;
 const slope=Math.atan2(2.48,5.77);
 for(const sign of [-1,1]){const sh=B(6.32,.16,11.38,sign*2.88,4.42,0,roof);sh.rotation.z=-sign*slope; const fascia=B(6.32,.16,.085,sign*2.88,4.34,5.73,trim);fascia.rotation.z=-sign*slope;B(.12,.15,11.42,sign*5.74,3.06,0,trim);}
 B(.21,.14,11.49,0,5.66,0,trim);B(.72,1.42,.62,-2.86,4.8,-1.92,cream);B(.82,.09,.72,-2.86,5.52,-1.92,trim);
 B(10.48,.13,10.39,0,3.03,0,white);
 function windowFrame(x,y,z,w,h,angle=0){const o=group(x,y,z);o.rotation.y=angle;B(w,h,.029,0,0,0,glass,o).castShadow=false;for(const dx of [-w/2,0,w/2])B(.07,h,.12,dx,0,0,trim,o);for(const dy of [-h/2,h/2])B(w+.07,.07,.12,0,dy,0,trim,o);B(w+.14,.055,.23,0,-h/2-.03,0,stoneM,o);return o;}
 windowFrame(-3.77,1.54,F,1.98,1.70);windowFrame(3.32,1.54,F,2.43,1.70);windowFrame(fw,1.65,.65,4,1.6,Math.PI/2);
 // Open door, an entry console, and a wide opening into the bedroom/office.
 B(.09,2.40,.29,-.77,1.20,F,darkOak);B(.09,2.40,.29,.77,1.20,F,darkOak);B(1.63,.085,.29,0,2.39,F,darkOak);
 B(.068,2.32,1.42,.695,1.2,F-.74,darkOak);for(let i=0;i<7;i++)B(.078,2.3,.018,.695,1.2,F-.10-i*.2,oakM);
 B(.1,.06,.22,.62,1.11,F-1.22,trim);
 wall(3.92,2.9,.13,-3.36,1.55,.03,white);wall(4.72,2.9,.13,3.03,1.55,.03,white);wall(2.05,.59,.13,-.37,2.75,.03,white);
 for(const x of [-1.4,.66])B(.08,2.48,.21,x,1.35,.03,oakM);
 for(const z of [-5.0,5.05])B(10.5,.1,.034,0,.16,z,oakM);
 function table(x,z,w,d,h,material=oakM){B(w,.073,d,x,h,z,material);for(const u of [-1,1])for(const v of [-1,1])B(.058,h,.06,x+u*(w/2-.10),h/2,z+v*(d/2-.09),material);}
 table(-3.25,3.6,2.05,.56,.86);B(1.89,.25,.48,-3.25,.68,3.6,darkOak);
 const router=group(-2.99,.92,3.60);router.rotation.y=-.12;
 B(.39,.038,.216,0,0,0,black,router);B(.37,.032,.20,0,.038,0,white,router);B(.36,.022,.197,0,.063,0,white,router);for(let i=0;i<9;i++)B(.013,.001,.076,-.11+i*.027,.075,-.02,trim,router);
 const green=new T.MeshStandardMaterial({color:'#81d6a4',emissive:'#5edda4',emissiveIntensity:1});for(let i=0;i<3;i++)B(.012,.009,.005,-.05+i*.02,.023,.109,green,router);
 const wifiCable=cyl(.008,.008,.29,-3.2,.92,3.48,trim);wifiCable.rotation.z=1.57;
 B(2.36,.016,2.37,-2.58,.125,1.6,sage);B(1.36,.39,.71,-3.95,.31,1.15,cloth);B(.085,.56,.71,-4.60,.63,1.15,cloth);B(1.36,.56,.17,-3.95,.63,.83,cloth);B(.34,.28,.14,-4,.59,1.03,sage);
 // Bedroom: laptop on the oak desk, phone on the opposite bedside cabinet.
 table(2.55,-4.10,2.12,.78,.85);
 B(1.65,.27,2.00,-3.57,.28,-3.5,darkOak);B(1.67,.24,2.02,-3.57,.50,-3.50,cloth);B(1.7,.71,.12,-3.57,.48,-4.55,sage);B(1.61,.045,1.43,-3.57,.64,-3.24,sage);for(const x of [-3.98,-3.17])sphere(.31,.09,.21,x,.68,-4.11,white);
 B(2.05,.014,2.25,2.42,.133,-2.6,cloth);
 const laptop=group(2.43,.897,-4.1);laptop.rotation.y=.17;
 B(.445,.019,.287,0,0,0,grey,laptop);B(.317,.004,.161,0,.012,-.037,black,laptop);
 for(let j=0;j<5;j++)for(let i=0;i<14;i++)B(.018,.004,.018,(i-6.5)*.021,.015,-.10+j*.026,trim,laptop);
 B(.13,.003,.065,0,.013,.081,grey,laptop);
 const hinge=new T.Group();hinge.position.set(0,.004,-.132);hinge.rotation.x=-.19;laptop.add(hinge);
 B(.444,.289,.014,0,.147,0,grey,hinge);B(.426,.266,.003,0,.145,.009,black,hinge);
 const screen=tex(512,(x,n)=>{const q=x.createLinearGradient(0,0,n,n);q.addColorStop(0,'#2b4240');q.addColorStop(1,'#8e9779');x.fillStyle=q;x.fillRect(0,0,n,n);x.fillStyle='#e7eaddcf';x.fillRect(96,107,320,290);x.fillStyle='#58776d';for(let i=0;i<8;i++)x.fillRect(126,148+i*26,180+(i%3)*16,5);});
 const screenMat=new T.MeshBasicMaterial({map:screen,toneMapped:false});B(.402,.245,.002,0,.145,.012,screenMat,hinge);
 const stoolMat=mat('#bda88d',linen);B(.57,.074,.53,2.63,.49,-3.27,stoolMat);for(const x of [2.41,2.85])for(const z of [-3.49,-3.04])B(.036,.5,.036,x,.25,z,oakM);
 table(4.55,-1.36,.86,.54,.85,darkOak);B(.78,.32,.49,4.55,.67,-1.36,oakM);
 const phone=group(4.48,.905,-1.30);phone.rotation.y=.58;
 const sh=new T.Shape(),W=.092,D=.169,R=.015;sh.moveTo(-W/2+R,-D/2);sh.lineTo(W/2-R,-D/2);sh.quadraticCurveTo(W/2,-D/2,W/2,-D/2+R);sh.lineTo(W/2,D/2-R);sh.quadraticCurveTo(W/2,D/2,W/2-R,D/2);sh.lineTo(-W/2+R,D/2);sh.quadraticCurveTo(-W/2,D/2,-W/2,D/2-R);sh.lineTo(-W/2,-D/2+R);sh.quadraticCurveTo(-W/2,-D/2,-W/2+R,-D/2);
 const body=M(new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:8}),grey,0,0,0,phone);body.rotation.x=-Math.PI*.5;
 const lock=tex(128,(x,n)=>{const g=x.createLinearGradient(0,0,n,n);g.addColorStop(0,'#52656b');g.addColorStop(1,'#1c302c');x.fillStyle=g;x.fillRect(0,0,n,n);x.textAlign='center';x.font='23px sans-serif';x.fillStyle='#fbf7e9';x.fillText('17:15',64,47);});
 const d=M(new T.ShapeGeometry(sh,12),new T.MeshBasicMaterial({map:lock,toneMapped:false}),0,.014,0,phone);d.rotation.x=-Math.PI*.5;const uv=d.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/W+.5,uv.getY(i)/D+.5);
 const lamp=mat('#f4e3ba');const glow=new T.MeshStandardMaterial({color:'#fff4d8',emissive:'#f8d4a0',emissiveIntensity:.3});
 function lampAt(x,z,y){cyl(.13,.14,.037,x,y+.015,z,darkOak);cyl(.022,.026,.29,x,y+.175,z,trim);cyl(.10,.19,.22,x,y+.38,z,lamp);cyl(.065,.11,.015,x,y+.267,z,glow);}
 lampAt(4.75,-1.51,.89);lampAt(1.76,-4.25,.89);
 const ceramics=mat('#af8568'), iron=mat('#6a665a');
 const book=['#6b7c66','#ac6e59','#ac9367','#c4bc9b','#344749'].map(x=>mat(x));
 for(let k=0;k<4;k++)B(.15-k*.012,.025,.19,3.11,.898+k*.027,-4.22,book[k]);
 for(let k=0;k<3;k++)B(.158,.024,.20,-3.91,.901+k*.025,3.55,book[k+1]);
 cyl(.079,.060,.139,3.36,.958,-4.25,ceramics);
 B(.46,.018,.33,4.62,.894,-1.34,iron);
 const print=tex(256,(x,n)=>{x.fillStyle='#efe8dc';x.fillRect(0,0,n,n);x.fillStyle='#789083';x.beginPath();x.arc(128,109,66,0,Math.PI*2);x.fill();x.fillStyle='#c48c6f';x.beginPath();x.arc(142,141,48,0,Math.PI*2);x.fill();x.fillStyle='#203f34';for(let j=0;j<14;j++)x.fillRect(49+j*10,175,3,36-j);});
 const art=mat('#ffffff',print);
 for(const [x,y,z] of [[2.34,1.92,-5.09],[3.07,1.77,-5.09]]){
  B(.52,.63,.055,x,y,z,darkOak);B(.469,.585,.005,x,y,z+.031,art);
 }
 for(let i=0;i<4;i++){B(.065,1.94,.075,4.98,1.06,-4.18+i*.26,oakM);}
 for(let i=0;i<3;i++){B(.55,.052,1.05,4.68,.36+i*.51,-4.14,oakM);for(let j=0;j<9;j++)B(.17,.18+(j%3)*.06,.027,4.86,.48+i*.51+(j%3)*.03,-4.53+j*.075,book[j%book.length]);}
 const plantLeaf=mat('#5f7555'); const plantStem=mat('#59654a');
 function plant(x,z,base,scale=1){
  cyl(.18*scale,.14*scale,.22*scale,x,base+.11*scale,z,ceramics);cyl(.168*scale,.167*scale,.015,x,base+.209*scale,z,darkOak);
  for(let j=0;j<9;j++){const h=(.27+j*.043)*scale,a=j*2.39;const u=Math.cos(a)*h*.34,v=Math.sin(a)*h*.34;const stem=cyl(.007*scale,.006*scale,h,x+u*.36,base+.20*scale+h*.46,z+v*.36,plantStem);stem.rotation.z=-u/h;stem.rotation.x=v/h;const L=sphere(.065*scale,.021*scale,.114*scale,x+u,base+.2*scale+h,z+v,plantLeaf);L.rotation.set(.45*Math.cos(a),a,.33);}
 }
 plant(-4.11,3.77,.89,.53);plant(4.7,-2.02,.12,1.65);plant(1.3,6.20,.04,1.2);plant(-1.26,6.16,.04,1.2);

 // Garden detailing, foliage silhouettes, and parked car.
 const leaves=['#6c7849','#91a067','#596343','#849365','#495e3d'].map(x=>mat(x));
 const bark=mat('#65513c',oak), foliageGeo=new T.IcosahedronGeometry(1,2);
 for(const [x,z,height] of [[-5.8,9,4.3],[-7,13,5.6],[7.5,10,5.4],[-8,-2,7],[7,1,6],[-11,14,5],[10,14,5],[-10,1,8]]){
   const t=cyl(.065,.17,height*.72,x,height*.36,z,bark, s,8);t.rotation.z=(r()-.5)*.17;
   for(let j=0;j<16;j++){const o=M(foliageGeo,leaves[j%5],x+(r()-.5)*height*.47,height*(.57+r()*.49),z+(r()-.5)*height*.47);o.scale.set(.32+r()*.67,.38+r()*.58,.35+r()*.75);}
 }
 for(let i=0;i<46;i++){const z=6+r()*8.5, x=i<27?-1.35-r()*2.9:1.55+r()*1.1;const a=.08+r()*.26;const o=M(foliageGeo,leaves[i%5],x,a*.7,z);o.scale.set(a*1.6,a*.8,a);if(i%3===0){const f=sphere(a*.28,a*.20,a*.26,x,a*1.28,z,white);f.castShadow=false;}}
 const car=group(4.05,.32,9.33);car.rotation.y=-.065;
 B(1.75,.38,3.7,0,.28,0,grey,car);sphere(.9,.38,1.93,0,.31,0,grey,car);sphere(.72,.49,1.17,0,.66,-.16,black,car);sphere(.675,.20,.89,0,.96,-.20,grey,car);
 for(const a of [-1,1])for(const k of [-1,1]){const wheel=cyl(.34,.34,.19,a*.844,.04,k*1.14,black,car,20);wheel.rotation.z=Math.PI/2;const hub=cyl(.20,.20,.204,a*.854,.04,k*1.14,grey,car,12);hub.rotation.z=Math.PI/2;}
 for(const a of [-1,1]){B(.29,.089,.04,a*.59,.37,1.78,white,car);B(.29,.089,.04,a*.59,.37,-1.78,mat('#91282d'),car);}

 // Distinct service objects: desktop workstation and backup station.
 const caseMat=mat('#202326',null,.42,.3), metal=mat('#505557',null,.4,.6);
 const led=new T.MeshStandardMaterial({color:'#e4af71',emissive:'#db8c43',emissiveIntensity:1.4});
 const pc=group(3.32,1.11,-4.10);B(.34,.44,.44,0,0,0,caseMat,pc);B(.32,.43,.018,0,0,.225,metal,pc);
 for(let i=0;i<2;i++){cyl(.075,.075,.026,0,-.08+i*.18,.243,caseMat,pc).rotation.x=Math.PI/2;M(new T.TorusGeometry(.074,.006,8,32),led,0,-.08+i*.18,.259,pc);for(let j=0;j<5;j++){const blade=B(.016,.052,.007,0,-.08+i*.18,.266,metal,pc);blade.rotation.z=j*Math.PI*2/5;}}
 for(let i=0;i<3;i++)B(.035,.015,.008,-.095+i*.06,.186,.244,led,pc);
 table(2.25,-1.55,.98,.46,.85,darkOak);const nas=group(2.25,1.025,-1.55);B(.34,.28,.35,0,0,0,caseMat,nas);
 for(let i=0;i<4;i++){B(.068,.237,.013,-.118+i*.078,0,.181,metal,nas);B(.04,.009,.006,-.118+i*.078,.10,.191,green,nas);B(.046,.025,.006,-.118+i*.078,-.084,.191,caseMat,nas);}
 B(.15,.021,.12,2.61,.91,-1.54,black);
 const tablet=group(4.54,.95,-1.52);tablet.rotation.x=-.25;B(.28,.016,.18,0,0,0,grey,tablet);B(.26,.003,.16,0,.011,0,screenMat,tablet);
 // Closed continuous camera route, one retained scene.
 const points=[
 [[0,1.71,20.70],[.26,2.50,5.2],0],[[0,1.62,13.18],[0,2.05,4.7],0],[[0,1.59,8.35],[0,1.68,4.37],0],[[-.10,1.58,5.13],[-.17,1.27,2.58],0],
 [[-.69,1.55,3.12],[-2.23,1.05,3.55],1],[[-1.42,1.46,2.91],[-2.99,.94,3.58],1],[[-.91,1.56,1.55],[-.57,1.38,.22],1],
 [[-.34,1.57,.37],[.02,1.38,-1.70],2],[[.09,1.54,-1.20],[1.73,1.05,-3.02],2],[[1.55,1.43,-2.64],[2.42,1.07,-4.11],2],[[2.24,1.35,-2.89],[2.43,1.07,-4.10],2],
 [[3.36,1.44,-2.80],[4.30,1.0,-1.67],3],[[3.99,1.26,-1.91],[4.48,.93,-1.30],3],
 [[3.60,1.45,-2.65],[3.32,1.1,-4.10],4],[[2.89,1.40,-3.06],[3.32,1.13,-4.10],4],
 [[2.66,1.48,-2.22],[2.25,1.02,-1.55],5],[[1.35,1.52,-2.05],[2.25,1.02,-1.55],5],[[-.34,1.56,-.53],[-.34,1.45,1.55],5],
 [[-.34,1.56,.7],[0,1.50,4.4],0],[[0,1.57,3.6],[0,1.6,6.3],0],[[0,1.60,6.6],[0,1.8,13.1],0],[[0,1.64,13.2],[0,1.8,19.1],0],[[.8,1.7,18.3],[1.0,1.8,20.1],0],[[1.2,1.7,21.5],[0,2.1,8.0],0]
 ];
 const starts=[0,5,10,12,14,16],N=points.length;
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p[0])),true,'centripetal'),gaze=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p[1])),true,'centripetal');batchStatic(s);
 const aim=new T.Vector3();let viewW=0,viewH=0,visible=true,last=0,position=0,speed=0,dir=1,target=null,frame=0,lost=false,drag=null,dirty=true;
 function draw(now){frame=0;if(!visible||lost)return;const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;
  const prev=position;
  if(target!==null){const delta=target-position;position+=delta*(1-Math.exp(-4.3*dt));if(Math.abs(delta)<.012){position=target;target=null;speed=0;}}
  else {const desired=paused||reduced()?0:dir*.085;const rate=Math.abs(speed)>Math.abs(desired)?1.6:.8;speed=desired+(speed-desired)*Math.exp(-rate*dt);if(Math.abs(speed)<.00001)speed=0;position+=speed*dt;}
  if(Math.abs(position)>N*10000){const offset=Math.trunc(position/N)*N;position-=offset;if(target!==null)target-=offset;}
  const p=mod(position,N),u=p/N,w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){frame=requestAnimationFrame(draw);return;}
  if(w!==viewW||h!==viewH){viewW=w;viewH=h;let dpr=Math.min(devicePixelRatio||1,2);while(w*h*dpr*dpr>9500000&&dpr>.5)dpr-=.25;renderer.setPixelRatio(dpr);cam.aspect=w/h;cam.fov=w<h?64:53;cam.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;}
  if(dirty||prev!==position){dirty=false;path.getPoint(u,cam.position);gaze.getPoint(u,aim);if(aim.distanceToSquared(cam.position)<.01)aim.z-=1;cam.lookAt(aim);renderer.render(s,cam);root.setAttribute('data-world-ready','');chapter(points[Math.floor(p)][2]);}frame=requestAnimationFrame(draw);
 }
 function push(amount){target=null;dir=Math.sign(amount)||dir;speed=Math.max(-3.2,Math.min(3.2,speed+amount));hideHint();}
 function go(id){hideHint();const p=mod(position,N),delta=mod(starts[id]-p,N);target=position+(delta>N/2?delta-N:delta);speed=0;if(reduced()){position=target;target=null;dirty=true;chapter(id,true);}}
 motion={go,stop(){target=null;speed=0;}};const interactive=e=>e.target.closest('a,button,input,textarea,select');
 root.addEventListener('wheel',e=>{if(e.ctrlKey||interactive(e))return;e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?root.clientHeight:1);push(Math.max(-240,Math.min(240,dy))*.0022);},{passive:false});
 root.addEventListener('pointerdown',e=>{if(interactive(e)||e.button!==0)return;drag={id:e.pointerId,y:e.clientY};root.setPointerCapture(e.pointerId);root.setAttribute('data-dragging','');});
 root.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const d=drag.y-e.clientY;drag.y=e.clientY;if(d)push(d*.008);});
 const end=e=>{if(drag?.id===e.pointerId){drag=null;root.removeAttribute('data-dragging');}};for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,end);
 root.addEventListener('keydown',e=>{if(interactive(e)||e.ctrlKey||e.altKey||e.metaKey)return;let amount=0;if(['ArrowDown','PageDown','ArrowRight'].includes(e.key))amount=.9;if(['ArrowUp','PageUp','ArrowLeft'].includes(e.key))amount=-.9;if(amount){e.preventDefault();push(amount);}else if(e.code==='Space'){e.preventDefault();pause(!paused);motion.stop();hideHint();}else if(e.key==='Escape'){pause(true);motion.stop();document.querySelector('#intervention').scrollIntoView();}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;motion=null;cancelAnimationFrame(frame);frame=0;root.removeAttribute('data-world-ready');pause(true);});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!lost&&!frame){last=0;frame=requestAnimationFrame(draw);}else if(!visible){cancelAnimationFrame(frame);frame=0;last=0;}},{threshold:0}).observe(root);
 frame=requestAnimationFrame(draw);
}
