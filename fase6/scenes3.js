// ================= ESCENAS 3D CON EL MISMO TIEMPO QUE LAS 2D =================
const STARS=[...Array(140)].map((_,i)=>[R(i)*W,R(i*3.7)*1000,R(i*7)*2+.6]);
function sky(kind,t){let a,b,cc;
  if(kind==='tokyo'){a='#05030c';b='#3a0f4a';cc='#2a0a3a'}else if(kind==='dusk'){a='#140a24';b='#a83a3a';cc='#6a2a3a'}else if(kind==='forest'){a='#03060e';b='#1c2c46';cc='#14203a'}else{a='#05060f';b='#141a33';cc='#2a2440'}
  const g=c.createLinearGradient(0,0,0,1200);g.addColorStop(0,a);g.addColorStop(.75,b);g.addColorStop(1,cc);c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120);
  if(kind!=='dusk')for(const [x,y,r] of STARS){c.fillStyle=`rgba(255,255,255,${.35+.35*Math.sin(t*2+x)})`;c.fillRect(x,y,r,r)}}
function moon(x,y,r){c.fillStyle='#e6edf3';c.beginPath();c.arc(x,y,r,0,7);c.fill();const g=c.createRadialGradient(x,y,r,x,y,r*3);g.addColorStop(0,'rgba(190,210,255,.35)');g.addColorStop(1,'rgba(190,210,255,0)');c.fillStyle=g;c.fillRect(x-r*3,y-r*3,r*6,r*6)}
function glow(x,y,r,col,a){if(!(r>0))return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function pj(vp,p){return E3.project(vp,p)}
function smoke3(vp,src,t,k,n,col){n=n||10;for(let i=0;i<n;i++){const a=((t*.45+i/n+(k||0)*.3)%1);const p=pj(vp,[src[0]+Math.sin(i*2+t)*.15*a+a*.25,src[1]+a*1.3,src[2]]);
  if(p[2]>0){const r=(12+a*60)*5/p[2];c.fillStyle=(col||'rgba(225,225,232,A)').replace('A',.3*(1-a));c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill()}}}
function flash3(vp,p3,size){const p=pj(vp,p3);if(p[2]>0){glow(p[0],p[1],(size||110)*6/p[2]+18,'rgba(255,210,110,A)',.95);c.fillStyle='rgba(255,250,230,.9)';c.beginPath();c.arc(p[0],p[1],Math.max(4,22/p[2]*6),0,7);c.fill()}}
function redEyes3(vp,head){for(const s of [-1,1]){const p=pj(vp,[head[0]+s*.055,head[1],head[2]]);if(p[2]>0)glow(p[0],p[1],Math.min(90,40/p[2]*3),'rgba(255,30,30,A)',.55)}}
function put3D(t){E3.post(t||0);c.drawImage(E3.cv3,0,0);
  // niebla baja que se mueve
  const tt=t||0;for(let i=0;i<7;i++){const x=((i*260+tt*40)%1600)-260,y=1250+R(i)*500;const g=c.createRadialGradient(x,y,10,x,y,420);g.addColorStop(0,'rgba(150,120,190,.1)');g.addColorStop(1,'rgba(150,120,190,0)');c.fillStyle=g;c.fillRect(x-420,y-420,840,840)}
  const v=c.createRadialGradient(540,960,500,540,960,1250);v.addColorStop(0,'rgba(10,0,20,0)');v.addColorStop(1,'rgba(10,0,20,.45)');c.fillStyle=v;c.fillRect(0,0,W,H)}
const ME_HEAD=[0,1.665,.14];
const sc3={
 cancha:{draw(lt){const cyc=G.cyc??(lt%10),shoot=cyc>6,shot=cyc<3.5?'A':cyc<6?'B':'C';
   sky('night',lt);moon(820,200,52);let o;
   if(shot==='A'){const u=cyc/3.5;o={eye:W3.lerp([-1,7,17],[3,4,12],W3.ez(u)),target:[0,1.4,-3],fov:.95}}
   else if(shot==='B'){const u=(cyc-3.5)/2.5;o={eye:W3.lerp([1.4,1.75,4.6],[.7,1.68,3.3],W3.ez(u)),target:[0,1.45,0],fov:.8,sing:true}}
   else{const u=(cyc-6)/4;o={eye:W3.lerp([7.5,2.6,5.5],[6.2,2.4,7.5],W3.ez(u)),target:[-5,1.1,-5],fov:.85,shoot:true,yonkis:u}}
   if(G.panT!=null){o={eye:[0,2.3,7.2],target:[0,1.3,-1],fov:.85}}
   const vp=W3.drawCanxa(lt,o);put3D(lt);
   for(const x of [-9.5,9.5]){const p=pj(vp,[x,7.8,-8.7]);if(p[2]>0)glow(p[0],p[1],260*8/p[2]+40,'rgba(255,240,200,A)',.5)}
   if(G.chorus)redEyes3(vp,ME_HEAD);
   if(!shoot){smoke3(vp,[-.15,1.72,.22],lt,0);smoke3(vp,[-1.75,1.72,-1.0],lt,1);smoke3(vp,[.7,1.72,-.4],lt,2)}
   if(shoot&&(lt*6)%1<.35)[[-1.6,-1.2],[-.85,-.6],[.85,-.6],[1.6,-1.2]].forEach(([x,z],i)=>flash3(vp,[x-.85,1.37,z+.27]));
   hud(lt,{});if(shot!=='A'){minimap(190,1720,150,lt);icon('mision',270,1640,20)}zoneName('La Canxa',lt%10,.3)}},
 japon:{draw(lt){const cyc=lt%12,nitro=cyc>7&&cyc<10,on=cyc>1.2||(cyc>1.0&&Math.floor(lt*20)%2);
   sky('tokyo',lt);const r=W3.drawTokyo(lt,{nitro,on});put3D(lt);
   const rr=pj(r.vp,[r.car[0],r.car[1],r.car[2]]);
   for(const s of [-.35,.35]){const p=pj(r.vp,[r.car[0]+s,.3,r.car[2]+.1]);if(p[2]>0&&(nitro||Math.random()<.2))glow(p[0],p[1],nitro?70:40,nitro?'rgba(90,170,255,A)':'rgba(255,150,40,A)',.9)}
   if(nitro){c.strokeStyle='rgba(120,200,255,.5)';c.lineWidth=3;for(let i=0;i<36;i++){const a=R(i)*Math.PI*2,r0=200+((lt*900+i*97)%700);c.beginPath();c.moveTo(540+Math.cos(a)*r0,800+Math.sin(a)*r0*.6);c.lineTo(540+Math.cos(a)*(r0+180),800+Math.sin(a)*(r0+180)*.6);c.stroke()}
     c.fillStyle='rgba(60,140,255,.15)';c.fillRect(0,0,W,H);T('¡NITRO!',540,700,'italic 150px Anton','#7affff','#002a5a',14)}
   if(cyc<2.2){c.save();c.translate(540,480);P([[-70,-110],[70,-110],[70,110],[-70,110]],'#ddd','#000',6);P([[-26,-70],[26,-70],[26,70],[-26,70]],'#222');
     P(on?[[-22,-66],[22,-66],[22,0],[-22,0]]:[[-22,0],[22,0],[22,66],[-22,66]],on?'#3c3':'#c33');T(on?'ON':'OFF',0,160,'60px Anton','#fff','#000',8);c.restore()}
   speedo(lt,nitro?320+Math.sin(lt*20)*8:180+cyc*12,nitro);zoneName('Tokio',cyc,.4)}},
 pekin:{draw(lt){const cyc=lt%13;
   if(cyc<8){const fire=cyc>4;sky('night',lt);const r=W3.drawPekinIn(lt,{fire,fc:cyc-4,u:cyc%4,shake:fire&&cyc<6.5});put3D(lt);
     for(const p of [[-5,4.6,-3],[-1.5,4.6,-4],[2,4.6,-3],[5,4.6,-4],[-3,4.6,2],[3,4.6,2.5]]){const q=pj(r.vp,p);if(q[2]>0)glow(q[0],q[1],90*6/q[2]+20,'rgba(255,80,40,A)',.45)}
     if(fire&&cyc<6.8&&(lt*12)%1<.5)r.crew.forEach(p=>flash3(r.vp,[p[0]+.75,p[1],p[2]],80));
     if(!fire){const q=pj(r.vp,[1.7,2.15,0]);c.fillStyle='#fff';c.beginPath();c.ellipse(q[0],q[1]-60,170,64,0,0,7);c.fill();T('¿Traes el dinero?',q[0],q[1]-46,'38px Archivo','#111')}
     if(G.chorus||fire)redEyes3(r.vp,[-1.56,1.665,0]);
     hud(lt,{});mission(fire?'¡Elimina a la mafia!':'Reúnete con la mafia en Pekín.',cyc%4,300)}
   else{const k=(cyc-8)/5;sky('dusk',lt);moon(240,260,60);const r=W3.drawPekinOut(lt,{k});put3D(lt);
     for(let i=0;i<12;i++){const a=((lt*1.5+i/12)%1);const p=pj(r.vp,[r.dust[0]-a*3,r.dust[1]+a*.8,r.dust[2]]);if(p[2]>0){c.fillStyle=`rgba(200,170,140,${.35*(1-a)})`;c.beginPath();c.arc(p[0],p[1],(20+a*80)*5/p[2],0,7);c.fill()}}
     hud(lt,{});minimap(190,1720,150,lt);mission('Huye de la zona.',cyc-8,300);zoneName('Pekín',cyc-8,.2)}}},
 calle:{draw(lt){const u=.5-.5*Math.cos(lt*.22),ss=u*u*(3-2*u),camX=6+48*ss,cyc=lt%9;
   sky('night',lt);moon(860,210,44);
   const car=cyc<4.5?{kind:'suv',x:camX-26+cyc/4.5*52,dir:1}:{kind:G.carFire?'toyoff':'berlina',x:camX+26-(cyc-4.5)/4.5*52,dir:-1};
   const vp=W3.drawStreet(lt,{camX,car,open:true});put3D(lt);
   for(const x of [0,20,40,60]){const p=pj(vp,[x,7.6,-3.1]);if(p[2]>0)glow(p[0],p[1],200*8/p[2]+30,'rgba(255,220,150,A)',.45)}
   for(const [x,col] of [[36,'rgba(120,255,140,A)'],[46,'rgba(255,80,80,A)'],[56,'rgba(255,200,60,A)']]){const p=pj(vp,[x,4.6,-7.8]);if(p[2]>0)glow(p[0],p[1],260*8/p[2],col,.35)}
   const sz=car.dir>0?2:-1.5,sy=car.kind==='suv'?1.7:1.5;
   smoke3(vp,[car.x+.6*car.dir,sy,sz+(car.dir>0?.6:-.6)],lt,0,8);
   if(G.carFire&&(lt*6)%1<.35)flash3(vp,[car.x-.9*car.dir+.5*car.dir,sy-.1,sz+(car.dir>0?.9:-.9)],70);
   hud(lt,{});minimap(190,1720,150,lt);zoneName(ss<.5?'Los Garajes':'La Tienda',cyc,.2)}},
 penthouse:{draw(lt){const cyc=lt%12,m=cyc<4?0:cyc<8?1:2;sky('night',lt);
   const vp=W3.drawPent(lt,{mode:m,u:cyc%4});put3D(lt);
   {const p=pj(vp,[4.5,4.1,-2]);if(p[2]>0)glow(p[0],p[1],300*6/p[2],'rgba(255,160,60,A)',.5)}
   if(m===0)smoke3(vp,[-.15,1.4,-.85],lt,0,12,'rgba(200,140,230,A)');
   if(m===2&&(lt*93/60*2)%1<.3)flash3(vp,[.9,1.05,-.5],90);
   if(m===1){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(60,300,960,110);T('"Sí… ya voy pa la canxa"',540,372,'italic 50px Archivo','#f2f2f2')}
   if(G.chorus)redEyes3(vp,[0,1.385,-.91]);
   hud(lt,{money:Math.floor(5000+(lt%12)/12*245000)});zoneName('Ático',lt%12,.3)}},
 terror:{draw(lt){const run=-14+(lt*4.2)%30;sky('forest',lt);moon(760,330,110);
   const vp=W3.drawForest(lt,{eye:[run+1.5,1.8,1.6],target:[run-3,1.2,-6],chase:run});put3D(lt);
   for(let j=0;j<2;j++){const head=[run-1.2*j,1.72,-6-j*.8];smoke3(vp,[head[0]+.2,head[1],head[2]],lt,j,6);
     for(let i=0;i<3;i++){const a=((lt*1.8+i/3+j*.4)%1);const p=pj(vp,[head[0]+.13,head[1]-.02-a*.25,head[2]+.05]);if(p[2]>0){c.fillStyle=`rgba(110,180,255,${1-a})`;c.beginPath();c.ellipse(p[0],p[1],3,6,0,0,7);c.fill()}}}
   let i=-1;{let lo=0,hi=KICKS.length-1;while(lo<=hi){const mm=(lo+hi)>>1;if(KICKS[mm]<=toReal(lt)){i=mm;lo=mm+1}else hi=mm-1}}
   const p=kick(toReal(lt));if(i>=0&&i%4===0&&p>.05){c.fillStyle=`rgba(220,235,255,${.55*p})`;c.fillRect(0,0,W,H)}
   if(G.v13)T('VIERNES 13',540,560,'120px Anton','#d22','#000',12);
   hud(lt,{});zoneName('Bosque Negro',lt%6,.2)}},
 coches:{draw(lt){sky('night',lt);const vp=W3.drawHighway(lt,{});put3D(lt);if(!G.noLabels)T('LOS TRES COCHES',540,300,'80px Anton',GOLD,'#000',10)}},
 mapa:sc.mapa
};
function toReal(lt){return lt}
// ---------- sustitutos 3D de las escenas especiales
function closeBlunt(t,u,dur){sky('night',t);const vp=W3.drawCanxa(t,{eye:[.3,1.74,1.45],target:[0,1.6,0],fov:.66,noCrew:false,meR:'smoke',meL:'down'});put3D(t);
  if(G.chorus)redEyes3(vp,ME_HEAD);
  const fl=.8+.2*Math.sin(t*40),p=pj(vp,[-.17,1.6,.3]);if(p[2]>0){c.fillStyle='#ffb02a';c.beginPath();c.ellipse(p[0],p[1],16*fl,34*fl,0,0,7);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.ellipse(p[0],p[1]+6,7,15,0,0,7);c.fill()}
  smoke3(vp,[-.17,1.68,.3],t,0,14);
  const w=Math.max(0,(u-(dur-.45))/.45);if(w>0){c.fillStyle=`rgba(230,230,235,${w})`;c.fillRect(0,0,W,H)}}
function cupClose(t){sky('night',t);W3.drawCanxa(t,{eye:[.7,1.5,1.4],target:[.15,1.32,0],fov:.7,meR:'smoke',meL:'cup'});put3D()}
function nocta(t,u){sky('night',t);W3.drawNocta(t,{u});put3D(t);
  for(let i=0;i<60;i++){const x=(R(i)*W+t*30)%W,y=(R(i*3)*H+t*900*(.6+R(i*7)*.4))%H;c.strokeStyle='rgba(180,200,255,.18)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+40);c.stroke()}
  const g=c.createRadialGradient(540,1250,80,540,1250,1000);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,W,H)}
function barber(t,u){sky('night',t);const vp=W3.drawBarber(t,{u});put3D(t);
  for(const x of [-5.4,5.4]){const p=pj(vp,[x,3,-2]);if(p[2]>0)glow(p[0],p[1],240*5/p[2],'rgba(255,150,40,A)',.5)}
  for(let i=0;i<16;i++){const a=((t*.8+i/16)%1);const p=pj(vp,[-.12+R(i)*.24,1.85-a*.9,-1.6]);if(p[2]>0){c.fillStyle='#3a2415';c.fillRect(p[0],p[1],4,10)}}
  T('BARBERÍA',540,300,'110px Anton','#c9952a','#000',10)}
function slashers(t,u){sky('forest',t);moon(540,300,90);const a=Math.min(1,u/3);
  const vp=W3.drawForest(t,{eye:W3.lerp([0,1.9,6.2],[0,1.7,4.6],W3.ez(u/4.7)),target:[0,1.3,0],slash:a});put3D(t);redEyes3(vp,[0,1.665,.14])}
function grito(t,u){const k=Math.min(1,u/1.05);sky('forest',t);moon(540,300,90);
  const sh=.03*k;const vp=W3.drawForest(t,{eye:[(Math.random()-.5)*sh,1.68+(Math.random()-.5)*sh,W3.lerp([4.6],[.55],k*k)[0]],target:[0,1.64,0],fov:.75-.2*k,slash:1,scream:1});put3D(t);redEyes3(vp,[0,1.665,.14]);
  c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,0,0,${.35*k})`;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
  for(let i=0;i<8;i++){const y=R(i+Math.floor(t*20))*H;c.drawImage(cv,0,y,W,30,(Math.random()-.5)*60*k,y,W,30)}
  const s=1+.5*Math.exp(-u*6);c.save();c.translate(540,1640);c.scale(s,s);T('AHHHHHH',0,60,'170px Anton','#fff','#000',16);c.restore();
  if(u>1.1){c.fillStyle='#000';c.fillRect(0,0,W,H)}}
function whoZoom(t,u){sky('night',t);moon(820,200,52);const k=W3.ez(u/.6);
  W3.drawCanxa(t,{eye:W3.lerp([-2,2.4,4],[-7.2,2.3,-5.6],k),target:[-11.7,2.2,-6],fov:.9,shoot:false});put3D(t);sirens(t,.6)}
function finale(t,u){G.hudOff=true;G.noZone=true;sky('night',t);moon(820,200,52);
  const vp=W3.drawCanxa(t,{eye:W3.lerp([0,2.6,8.5],[0,2.2,6.8],W3.ez(u/8)),target:[0,1.6,-2],fov:.85,meR:'smoke',meL:'cup'});put3D(t);
  for(const x of [-9.5,9.5]){const p=pj(vp,[x,7.8,-8.7]);if(p[2]>0)glow(p[0],p[1],260*8/p[2]+40,'rgba(255,240,200,A)',.5)}
  smoke3(vp,[-.15,1.72,.22],t,0);smoke3(vp,[-1.75,1.72,-1.0],t,1);G.noZone=false;
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,W,H);
  if(u>.4){const s=1+.5*Math.exp(-(u-.4)*8);c.save();c.translate(540,560);c.scale(s,s);T('MISSION PASSED!',0,0,'130px Anton','#e8b42a','#000',14);c.restore()}
  if(u>1.1){const s=1+.4*Math.exp(-(u-1.1)*8);c.save();c.translate(540,700);c.scale(s,s);T('RESPECT +99',0,0,'96px Anton','#ffffff','#000',12);c.restore()}
  const f=Math.min(1,Math.max(0,(t-132.6)/2.6));if(f>0){c.fillStyle=`rgba(0,0,0,${f})`;c.fillRect(0,0,W,H)}}

function underwater(t,u){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3aa0b8');g.addColorStop(.4,'#0e4a62');g.addColorStop(1,'#04161f');c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120);
  const r=W3.drawWater(t,{u});put3D(t);
  // rayos de luz desde la superficie
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=120+i*170+Math.sin(t*.6+i)*40;c.fillStyle=`rgba(120,220,240,${.05+.03*Math.sin(t*1.3+i)})`;c.beginPath();c.moveTo(x-30,0);c.lineTo(x+40,0);c.lineTo(x+220,H);c.lineTo(x+60,H);c.fill()}c.restore();
  // superficie ondulada
  c.strokeStyle='rgba(200,245,255,.35)';c.lineWidth=4;for(let k=0;k<3;k++){c.beginPath();for(let x=0;x<=W;x+=20)c.lineTo(x,150+k*28+Math.sin(x/60+t*2+k)*10);c.stroke()}
  // burbujas
  r.heads.forEach((hd,j)=>{const n=r.dead?4:16;for(let i=0;i<n;i++){const a=((t*(r.dead?.3:.9)+i/n+j*.37)%1);const p=pj(r.vp,[hd[0]+Math.sin(i*3+t)*.15,hd[1]+a*5,hd[2]+.1]);
    if(p[2]>0){c.strokeStyle=`rgba(220,250,255,${.8*(1-a)})`;c.lineWidth=2;c.beginPath();c.arc(p[0],p[1],(3+R(i)*7)*4/p[2]+2,0,7);c.stroke()}}});
  for(let i=0;i<40;i++){const x=(R(i)*W+t*12*(R(i*2)-.5))%W,y=(R(i*5)*H-t*20*R(i*3)+H)%H;c.fillStyle='rgba(200,240,255,.25)';c.fillRect(x,y,2,2)}
  c.fillStyle='rgba(0,40,60,.18)';c.fillRect(0,0,W,H);
  hud(t,{});minimap(190,1720,150,t);zoneName('El Muelle',u,.2)}
