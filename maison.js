// Original, dependency-free 3D geometry. World X = east, Y = up, Z = depth.
(() => {
const root=document.querySelector('[data-visite]'), host=root?.querySelector('[data-scene]'), canvas=host?.querySelector('canvas');
const steps=Array.from(root?.querySelectorAll('[data-camera]')||[]);
if(!canvas||steps.length!==5||typeof ResizeObserver==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
const M={wall:'#bfc3b8',white:'#e9e4d7',edge:'#263843',glass:'#628495',wood:'#9d6841',oak:'#aa916f',dark:'#1d2f3c',leaf:'#385951',grass:'#314c42',stone:'#779192',cloth:'#6d8d85',blue:'#6cc3e9',water:'#549cae',rug:'#ab846b',warm:'#edc491'};
const faces=[], water=[], beacons=[], vantaux=[];
const shade=(hex,k)=>{const a=parseInt(hex.slice(1),16);return 'rgb('+[a>>16,(a>>8)&255,a&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')'};
const face=(pts,c)=>faces.push({pts,c});
function box(x,y,z,w,h,d,c){
const X=x+w,Y=y+h,Z=z+d;
face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],shade(c,1.10));
face([[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],shade(c,.91));
face([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],shade(c,.78));
face([[x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z]],shade(c,.87));
face([[X,y,Z],[x,y,Z],[x,Y,Z],[X,Y,Z]],shade(c,.72));
}
function disk(x,y,z,r,c,n=18){face(Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r]}),c);}
function tree(x,z,h){box(x-.10,0,z-.10,.20,h*.7,.20,'#655749');for(let i=0;i<5;i++){const a=i*2.39;box(x+Math.cos(a)*.5-.53,h*.49+i*.13,z+Math.sin(a)*.48-.48,1.06,.65,.96,i%2?'#4c7561':'#3e6657')}}
function display(x,y,z,w,h){box(x,y,z,w,h,.10,M.dark);box(x+.06,y+.06,z-.017,w-.12,h-.12,.014,M.blue)}
function rug(x,z,w,d,c=M.rug){box(x,.069,z,w,.012,d,c)}
function chair(x,z){box(x,.42,z,.53,.12,.55,M.cloth);box(x,.48,z+.45,.53,.52,.09,M.cloth);for(const X of [x+.04,x+.44])for(const Z of [z+.05,z+.45])box(X,.07,Z,.05,.38,.05,M.dark)}
function desk(x,z,w){box(x,.87,z,w,.08,.70,M.wood);for(const X of [x+.08,x+w-.15])for(const Z of [z+.07,z+.56])box(X,.08,Z,.07,.8,.07,M.dark)}
// Forecourt and open-corner pavilion. The unbuilt near wall is an intentional cutaway.
box(-18,-.15,-7,42,.14,45,M.grass);
box(-1,-.005,-7,2.4,.022,7.3,M.stone);for(let z=-6.5;z<0;z+=.63)box(-.91,.018,z,2.22,.007,.015,'#9bada4');
box(5,-.002,-6.2,4.1,.026,6.7,'#64757a');
for(const [x,z,height] of [[-5,-2,3.8],[-4.7,3.3,3.4],[9,-1.7,3.9],[10,4,3.7],[10,8,2.7],[-4,12,3.3]]) tree(x,z,height);
for(let z=-2;z<14;z+=.73){box(-4,.02,z,.51,.44,.55,'#476b55');box(9.2,.02,z,.47,.47,.55,'#496853')}
disk(-2.2,.25,-2.6,.89,'#829c9e');disk(-2.2,.28,-2.6,.74,M.water);box(-2.26,.23,-2.66,.12,.39,.12,'#8faaa9');water.push([-2.2,.66,-2.6]);
box(5.35,.20,-4.55,2.3,.52,3.32,'#7f9eae');box(5.63,.69,-3.98,1.74,.44,1.96,'#506c7d');box(5.74,1.13,-3.89,1.52,.045,1.68,'#85aabc');
for(const X of [5.24,7.5]) for(const Z of [-4.18,-1.86])box(X,.095,Z,.28,.36,.46,'#141e27');
box(5.52,.46,-4.58,.42,.13,.025,'#ffe0a2');box(7.10,.46,-4.58,.42,.13,.025,'#ffe0a2');
box(-2,.04,0,10.6,.025,15.2,M.oak);
// Front wall has an opening where the camera enters. Rooms open onto the same hall.
box(-2,.07,.1,.18,2.75,14.95,M.wall);box(8.42,.07,.1,.18,2.75,14.95,M.wall);box(-2,.07,14.9,10.6,2.75,.18,M.wall);
box(-2,.07,.07,2.4,2.75,.21,M.white);box(2.0,.07,.07,6.6,2.75,.21,M.white);box(.38,2.39,.02,1.64,.43,.28,M.dark);

// Contemporary Loire-Atlantique house: white gables, slate and timber shutters.
const xO=-2.30,xE=8.91,xR=3.30,zF=-.37,zB=15.40,yE=2.86,yR=5.60;
for(const z of [-.027,15.10])face([[-2,2.81,z],[3.3,5.25,z],[8.6,2.81,z]],'#f1e8d7');
face([[xO,yE,zF],[xR,yR,zF],[xR,yR,zB],[xO,yE,zB]],'#475360');
face([[xR,yR,zF],[xE,yE,zF],[xE,yE,zB],[xR,yR,zB]],'#394956');
for(let i=1;i<13;i++){
 const t=i/13,w=.010;
 for(const [a,b] of [[xO,xR],[xE,xR]]){
  const u=[a+(b-a)*t,yE+(yR-yE)*t+.019],v=[a+(b-a)*(t+w),yE+(yR-yE)*(t+w)+.019];
  face([[u[0],u[1],zF],[v[0],v[1],zF],[v[0],v[1],zB],[u[0],u[1],zB]],i%2?'#61707a':'#303e4d');
 }
}
box(xR-.06,yR-.01,zF,.12,.08,zB-zF,'#34414e');
box(-2.29,2.79,zF,11.17,.071,.082,'#394958');
box(6.32,3.82,4.76,.49,1.15,.63,'#b3a28b');box(6.26,4.95,4.71,.61,.09,.75,'#66716d');
for(const [x,w] of [[-1.6,1.58],[2.65,1.62],[6.26,1.48]]){
 for(let y=.12;y<2.66;y+=.38){box(x,y,-.089,w,.045,.02,'#dfd6c5');}
}
box(2.42,.55,-.075,2.55,.085,.12,'#8e9282');
for(const [x,z] of [[2.19,-.076],[5.11,-.076]]){
 box(x,.68,z,.27,1.53,.10,'#517b73');
 for(let y=.75;y<2.17;y+=.13)box(x+.035,y,z-.018,.20,.018,.022,'#7e9c88');
}
box(.20,1.94,-.014,.20,.25,.085,'#293f46');
box(.235,1.985,-.056,.13,.14,.044,'#e7c984');
// Stone gate posts, driveway opening and wooden pedestrian leaves.
for(const x of [-.91,2.27,5.05,9.12]){
 box(x-.17,0,-6.12,.34,1.35,.38,'#d4c9ad');box(x-.22,1.33,-6.17,.44,.10,.48,'#ede1c4');
}
for(const [u,v] of [[-4,-1.07],[2.43,4.88],[9.28,10.6]]) {
 for(let x=u;x<=v;x+=.19)box(x,.18,-6.01,.036,.84,.042,'#455d60');
 for(const y of [.34,.87])box(u,y,-6.01,v-u,.045,.055,'#3b5559');
}
for(const [x,direction] of [[-.73,1],[2.10,-1]]){
 const start=faces.length;
 for(let q=.06;q<1.38;q+=.13)box(x+direction*q-.025,.22,-5.90,.051,.77,.07,'#697c65');
 for(const y of [.36,.86])box(direction>0?x:x-1.37,y,-5.87,1.37,.05,.058,'#516856');
 vantaux.push({x,direction,pts:faces.splice(start)});
}
for(let n=0;n<19;n++){
 const x=(n%2?-3.36:3.64)+(Math.sin(n*2.7)*.4),z=-5.4+(n%10)*.46;
 box(x,.03,z,.20,.20+(n%3)*.07,.23,n%4===0?'#9b9683':'#557557');
}

box(2.36,.63,-.060,2.64,1.65,.047,M.dark);box(2.45,.71,-.085,2.46,1.49,.020,M.glass);for(let x=3.0;x<5;x+=.66)box(x,.70,-.102,.042,1.52,.02,M.dark);
box(5.25,.25,.034,2.9,2.28,.045,M.wood);for(let x=5.28;x<8.12;x+=.19)box(x,.25,.006,.02,2.28,.02,'#ba8d68');
for(const z of [4.1,7.8,11.45]){box(-2,.067,z,2.64,2.67,.17,M.wall);box(2.06,.067,z,6.54,2.67,.17,M.wall);box(.64,2.30,z,1.42,.44,.17,M.white);}
for(let z=1.3;z<14.7;z+=1){box(.7,.071,z,1.27,.009,.025,'#c4b092');}
rug(2.38,1.06,5.25,2.65,'#5e827a');rug(2.34,4.54,5.36,2.85,'#708a98');rug(2.36,8.15,5.36,2.95,'#b08c68');rug(2.38,11.73,5.36,2.80,'#788d86');
// Entrance: console, phone, lamp.
desk(4.32,2.82,2.55);box(4.98,1.08,2.97,.34,.58,.10,M.dark);box(5.015,1.14,2.95,.265,.42,.015,M.blue);
box(6.32,.96,3.15,.045,.58,.045,M.dark);box(6.16,1.49,2.99,.36,.24,.34,M.warm);
box(7.41,.07,2.73,.40,.48,.42,M.wood);tree(7.60,2.90,1.13);
// Living room: sofa and TV/router.
box(2.72,.15,5.17,2.47,.47,.95,M.cloth);box(2.70,.57,5.82,2.52,.61,.27,M.cloth);box(2.66,.44,5.14,.23,.47,.96,M.cloth);
box(5.90,.07,6.62,1.98,.60,.56,M.wood);display(6.09,1.03,6.72,1.58,.86);
box(6.12,.69,6.69,.41,.13,.25,M.dark);box(6.14,.83,6.70,.026,.29,.035,M.edge);box(6.46,.83,6.70,.026,.29,.035,M.edge);
box(6.24,.75,6.667,.08,.035,.01,M.blue);
// Study: laptop, keyboard and printer.
desk(4.49,10.00,2.89);chair(5.53,9.12);display(5.28,1.01,10.17,.77,.48);box(5.26,.952,9.99,.81,.037,.31,M.dark);
box(6.70,.95,10.09,.53,.27,.39,M.white);box(6.76,1.20,10.16,.33,.16,.031,'#f3f5ef');
box(4.23,1.33,10.52,3.64,.09,.22,M.dark);for(let x=4.5;x<6.2;x+=.33)box(x,1.42,10.54,.18,.38,.16,'#987456');
// Workshop: exposed tower and workbench.
desk(4.42,13.63,3.25);box(5.23,.95,13.80,.65,1.03,.63,M.dark);box(5.29,1.12,13.77,.53,.76,.035,M.glass);box(5.35,1.26,13.745,.13,.42,.023,M.blue);box(5.57,1.42,13.745,.13,.34,.023,M.blue);
box(6.24,.96,13.75,.49,.13,.35,M.warm);box(7.0,.96,13.77,.18,.31,.16,M.wood);
beacons.push([5.15,1.48,2.94],[6.36,1.22,6.60],[5.66,1.51,10.11],[5.53,2.0,13.71]);
const cameras=[
{from:[6.5,4.45,-14.5],to:[2.68,1.94,1.73]},
{from:[.86,1.65,1.42],to:[5.23,1.10,2.91]},
{from:[.91,1.68,5.06],to:[5.64,1.26,6.37]},
{from:[1.14,1.65,8.69],to:[5.72,1.23,10.14]},
{from:[1.22,1.66,12.28],to:[5.77,1.25,13.71]}
];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);const norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
let width=0,height=0,frame=0,begin=performance.now(),current=0,active=-1;
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
function render(ts){
 const centers=steps.map(s=>s.getBoundingClientRect().top+s.offsetHeight*.48);const middle=innerHeight*(innerWidth<=850?.66:.52);
 let target=0;
 while(target<centers.length-1&&centers[target+1]<middle)target++;
 let progress=target===centers.length-1?target:target+clamp((middle-centers[target])/(centers[target+1]-centers[target]),0,1);
 current+=(progress-current)*.15;
 const i=Math.min(cameras.length-2,Math.floor(current)),t=clamp(current-i,0,1),smooth=t*t*(3-2*t);
 const shot=cameras[i],next=cameras[i+1];let pos=mix(shot.from,next.from,smooth);let look=mix(shot.to,next.to,smooth);
 // During the initial transition, pass through the opening instead of the facade.
 if(i===0){const points=[[0,shot.from,shot.to],[.32,[1.02,2.36,-7.95],[1.07,1.62,1.2]],[.73,[1.05,1.73,-.60],[1.10,1.44,4.1]],[1,next.from,next.to]];let u=0;while(u<2&&t>points[u+1][0])u++;const [s,P,L]=points[u],[e,Q,T]=points[u+1];let w=clamp((t-s)/(e-s),0,1);w=w*w*(3-2*w);pos=mix(P,Q,w);look=mix(L,T,w);}
 const focus=norm(sub(look,pos)),right=norm(cross([0,1,0],focus)),up=norm(cross(focus,right));const dpi=canvas.width/width;ctx.setTransform(dpi,0,0,dpi,0,0);
 const paper=ctx.createLinearGradient(0,0,0,height);paper.addColorStop(0,'#527d9d');paper.addColorStop(.62,'#bad0d5');paper.addColorStop(1,'#75938f');ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
 const lens=Math.min(width,height)*.89;
 const camera=p=>{const v=sub(p,pos);return [dot(v,right),dot(v,up),dot(v,focus)]};
 const proj=p=>[width*.5+p[0]*lens/p[2],height*.49-p[1]*lens/p[2]];
 const near=.14;
 function clip(ps){const o=[];for(let j=0;j<ps.length;j++){let p=ps[j],q=ps[(j+1)%ps.length];if(p[2]>=near)o.push(p);if((p[2]>=near)!==(q[2]>=near))o.push(mix(p,q,(near-p[2])/(q[2]-p[2])))}return o;}
 const daylight=faces.concat(vantaux.flatMap(g=>{const theta=clamp((current-.08)/.31,0,1)*Math.PI*.48;return g.pts.map(f=>({c:f.c,pts:f.pts.map(([x,y,z])=>{const d=x-g.x,v=z+5.9;return [g.x+d*Math.cos(theta)-g.direction*v*Math.sin(theta),y,-5.9+g.direction*d*Math.sin(theta)+v*Math.cos(theta)]})}));}));
 const polygons=daylight.map(f=>{let p=clip(f.pts.map(camera));return {p,c:f.c,d:p.reduce((s,q)=>s+q[2],0)/(p.length||1)}}).filter(f=>f.p.length>2).sort((a,b)=>b.d-a.d);
 function polygon(f){ctx.fillStyle=f.c;ctx.beginPath();f.p.map(proj).forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 polygons.forEach(polygon);
 const sec=(ts-begin)/1000;
 if(current<.86)for(const p of water){for(let j=0;j<16;j++){const v=(sec*.72+j/16)%1,k=(j%4-1.5)*.23;let q=camera([p[0]+k*v,p[1]+1.0*v-1.27*v*v,p[2]+v*.23]);if(q[2]<near)continue;const [x,y]=proj(q);ctx.fillStyle='rgba(185,234,248,'+(.78-v*.38)+')';ctx.beginPath();ctx.arc(x,y,Math.max(1,2.1/q[2]),0,Math.PI*2);ctx.fill();}}
 const selected=Math.round(progress);if(selected>0&&selected<5){const p=camera(beacons[selected-1]);if(p[2]>near){const [x,y]=proj(p);if(x>0&&x<width&&y>0&&y<height){const r=8+Math.sin(sec*3)*2;ctx.strokeStyle='#c2f0ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#c2f0ff';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill()}}}
 if(active!==selected){active=selected;steps.forEach((s,j)=>s.toggleAttribute('data-actif',j===active));const l=host.querySelector('[data-piece]');if(l)l.textContent=steps[active].getAttribute('data-camera');}
}
let seen=true;
function tick(ts){frame=0;if(!seen||document.hidden||!width||!height)return;try{render(ts)}catch{root.classList.remove('visite-active');seen=false;return}frame=requestAnimationFrame(tick)}
function start(){if(!frame&&seen&&!document.hidden)frame=requestAnimationFrame(tick);}
new ResizeObserver(entries=>{const r=entries[0].contentRect;width=r.width;height=r.height;const d=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.max(1,Math.round(width*d));canvas.height=Math.max(1,Math.round(height*d));start()}).observe(host);
if('IntersectionObserver' in window)new IntersectionObserver(es=>{seen=es[0].isIntersecting;start()}).observe(root);
document.addEventListener('visibilitychange',start);
host.querySelector('.stage-stop')?.addEventListener('click',()=>{seen=false;cancelAnimationFrame(frame);frame=0;root.classList.remove('visite-active');root.querySelector('h1')?.setAttribute('tabindex','-1');root.querySelector('h1')?.focus();});
root.classList.add('visite-active');
})();