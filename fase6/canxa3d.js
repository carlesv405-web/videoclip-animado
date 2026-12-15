// ================= LA CANXA EN 3D =================
const {Mesh,box,hexa,cyl,decal,push,pop,tr,ry,rx,rz,P}=E3;
const LOOK_ME={skin:'#e3b596',skinD:'#c18c6a',hair:'#3a2415',tee:'#161515',jeans:'#86a4c8',shoe:'#f2f0ec',tattoo:true,me:true};
const CREW=[
 {skin:'#c48a64',skinD:'#9a6644',hair:'#111111',tee:'#f2f2f2',jeans:'#2a2a2e',shoe:'#1a1a1a',hat:'cap',hatCol:'#111111'},
 {skin:'#e0b090',skinD:'#b88a6a',hair:'#1a1410',tee:'#6e1a22',jeans:'#5a6a80',shoe:'#f2f2f2',hat:'beanie',hatCol:'#555555'},
 {skin:'#8a5a3a',skinD:'#6a4028',hair:'#0d0b0a',tee:'#25344f',jeans:'#2a2a2a',shoe:'#f2f2f2',hat:'cap',hatCol:'#eeeeee'},
 {skin:'#d8a888',skinD:'#b08060',hair:'#0d0b0a',tee:'#3a3a3a',jeans:'#86a4c8',shoe:'#c22a2a',hat:null}];

// ---------- texturas
function canvasTex(w,h,draw){const k=document.createElement('canvas');k.width=w;k.height=h;draw(k.getContext('2d'),w,h);return E3.texFrom(k)}
function graffitiTex(lines,top,bot,lineCol){return canvasTex(1024,512,(g,w,h)=>{
  const n=lines.length,size=n>1?190:230;g.textAlign='center';g.lineJoin='round';
  lines.forEach((s,i)=>{const y=h/2+(i-(n-1)/2)*size*1.02+size*.35;g.save();g.translate(w/2,y);g.rotate(-.04);
    g.font=`900 ${size}px "Archivo Black","Archivo",Impact,sans-serif`;g.lineWidth=size*.34;g.strokeStyle='#111';g.strokeText(s,0,0);
    g.lineWidth=size*.2;g.strokeStyle=lineCol;g.strokeText(s,0,0);const gr=g.createLinearGradient(0,-size*.8,0,size*.1);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillText(s,0,0);
    g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-g.measureText(s).width/2,-size*.62,g.measureText(s).width,size*.06);g.restore()})})}
function windowsTex(seed){return canvasTex(256,512,(g,w,h)=>{g.fillStyle='#14121c';g.fillRect(0,0,w,h);
  for(let y=10;y<h;y+=26)for(let x=8;x<w;x+=22){const r=Math.sin(seed*91+x*12.9+y*78.2)*43758.5;const v=r-Math.floor(r);
    g.fillStyle=v<.33?'#ffd78a':v<.4?'#9fd2ff':'#221e2a';g.fillRect(x,y,12,15)}})}

// ---------- vehículos low-poly
function carSedan(m,col,len){len=len||4.8;const w=1.8,hw=w/2;
  hexa(m,[[-len/2,.35,-hw],[len/2,.35,-hw],[len/2,.35,hw],[-len/2,.35,hw],[-len/2+.05,.95,-hw],[len/2-.1,.85,-hw],[len/2-.1,.85,hw],[-len/2+.05,.95,hw]],col);
  hexa(m,[[-len*.28,.95,-hw+.08],[len*.12,.95,-hw+.08],[len*.12,.95,hw-.08],[-len*.28,.95,hw-.08],[-len*.2,1.42,-hw+.15],[0,1.42,-hw+.15],[0,1.42,hw-.15],[-len*.2,1.42,hw-.15]],'#1a2430');
  for(const [x,z] of [[-len*.32,-hw],[len*.32,-hw],[-len*.32,hw],[len*.32,hw]]){cyl(m,x,.35,z,.34,.25,10,'#101010',0,'z');cyl(m,x,.35,z+(z>0?.13:-.13),.2,.02,8,'#b8bcc0',0,'z')}
  box(m,len/2,.7,-hw+.25,.04,.12,.3,'#fff3c8',1.6);box(m,len/2,.7,hw-.25,.04,.12,.3,'#fff3c8',1.6);
  box(m,-len/2,.75,-hw+.25,.04,.12,.35,'#ff2020',1.2);box(m,-len/2,.75,hw-.25,.04,.12,.35,'#ff2020',1.2)}
function carSUV(m,col){const len=4.8,hw=.98;
  hexa(m,[[-len/2,.5,-hw],[len/2,.5,-hw],[len/2,.5,hw],[-len/2,.5,hw],[-len/2,1.15,-hw],[len/2-.05,1.05,-hw],[len/2-.05,1.05,hw],[-len/2,1.15,hw]],col);
  hexa(m,[[-len/2+.15,1.15,-hw+.06],[len*.2,1.12,-hw+.06],[len*.2,1.12,hw-.06],[-len/2+.15,1.15,hw-.06],[-len/2+.45,1.75,-hw+.14],[len*.02,1.75,-hw+.14],[len*.02,1.75,hw-.14],[-len/2+.45,1.75,hw-.14]],'#1a2430');
  box(m,-0.6,1.78,0,2.2,.04,1.3,'#222');
  for(const [x,z] of [[-len*.3,-hw],[len*.3,-hw],[-len*.3,hw],[len*.3,hw]]){cyl(m,x,.42,z,.42,.28,10,'#101010',0,'z');cyl(m,x,.42,z+(z>0?.15:-.15),.26,.02,8,'#d0d4d8',0,'z')}
  box(m,len/2,.95,-hw+.25,.04,.14,.35,'#fff3c8',1.6);box(m,len/2,.95,hw-.25,.04,.14,.35,'#fff3c8',1.6);
  box(m,-len/2,1.0,-hw+.22,.04,.2,.3,'#ff2020',1.2);box(m,-len/2,1.0,hw-.22,.04,.2,.3,'#ff2020',1.2)}
function moto(m,col){
  for(const x of [-.72,.72]){cyl(m,x,.32,0,.32,.12,12,'#0d0d0d',0,'z');cyl(m,x,.32,.07,.18,.02,8,'#9aa0a6',0,'z');cyl(m,x,.32,-.07,.18,.02,8,'#9aa0a6',0,'z')}
  hexa(m,[[-.35,.35,-.12],[.3,.35,-.12],[.3,.35,.12],[-.35,.35,.12],[-.3,.68,-.12],[.25,.68,-.12],[.25,.68,.12],[-.3,.68,.12]],'#3a3a3a');
  hexa(m,[[-.15,.7,-.17],[.45,.7,-.17],[.45,.7,.17],[-.15,.7,.17],[-.1,.92,-.14],[.35,.95,-.14],[.35,.95,.14],[-.1,.92,.14]],col);
  box(m,-.45,.9,0,.5,.08,.24,'#141414');hexa(m,[[-.95,.82,-.1],[-.6,.82,-.1],[-.6,.82,.1],[-.95,.82,.1],[-.95,1.0,-.08],[-.6,.96,-.08],[-.6,.96,.08],[-.95,1.0,.08]],col);
  hexa(m,[[.4,.62,-.2],[.95,.6,-.18],[.95,.6,.18],[.4,.62,.2],[.42,1.1,-.18],[.82,1.02,-.14],[.82,1.02,.14],[.42,1.1,.18]],col);
  box(m,.97,.86,0,.04,.1,.12,'#fff3c8',1.4);box(m,-.97,.92,0,.03,.05,.1,'#ff2020',1.2);
  push();tr(.72,.32,0);rz(.35);box(m,0,.35,-.08,.04,.6,.04,'#cfd3d6');box(m,0,.35,.08,.04,.6,.04,'#cfd3d6');pop();
  box(m,.62,1.12,0,.06,.04,.6,'#222');cyl(m,-.55,.42,.16,.06,.5,8,'#cfd3d6',0,'x')}
function quad4(m,col){
  for(const [x,z] of [[-.6,-.48],[.6,-.48],[-.6,.48],[.6,.48]])cyl(m,x,.3,z,.3,.24,10,'#111',0,'z');
  box(m,0,.45,0,1.1,.25,.6,'#2a2a2a');
  hexa(m,[[-1,.55,-.62],[-.35,.55,-.62],[-.35,.55,.62],[-1,.55,.62],[-.95,.78,-.6],[-.4,.78,-.6],[-.4,.78,.6],[-.95,.78,.6]],col);
  hexa(m,[[.35,.55,-.62],[1,.55,-.62],[1,.55,.62],[.35,.55,.62],[.4,.78,-.6],[.95,.75,-.6],[.95,.75,.6],[.4,.78,.6]],col);
  box(m,-.1,.85,0,.7,.12,.34,'#141414');box(m,.35,.9,0,.2,.25,.3,col);box(m,.45,1.1,0,.06,.04,.7,'#222');
  for(let k=0;k<4;k++)box(m,.6+k*.1,.82,0,.03,.05,1.0,'#333');box(m,1.01,.7,0,.03,.08,.2,'#fff3c8',1.4)}

// ---------- personaje por bloques
function limb(m,len,w,col){box(m,0,-len/2,0,w,len,w,col)}
function arm(m,side,L,pose,t,tattoo){ // side -1 = brazo derecho del personaje (izquierda de la imagen)
  push();tr(side*.27,1.37,0);
  let ax=.08,az=side*.12,el=.25,ay=0;
  if(pose==='cup'){ax=-.35;el=1.75;az=side*.05}
  if(pose==='smoke'){ax=-.25;el=2.35;az=side*-.05}
  if(pose==='gun'){ax=-1.5;el=0;az=side*.05;ay=side*-.2}
  if(pose==='phone'){ax=-.1;el=2.75;az=side*.55}
  if(pose==='up'){ax=-2.6+Math.sin(t*6)*.2;el=.3;az=side*.2}
  if(pose==='talk'){ax=-.3;el=1.2+Math.sin(t*5)*.4;az=side*.1}
  ry(ay);rx(ax);rz(az);
  box(m,0,-.07,0,.14,.16,.14,L.tee);box(m,0,-.22,0,.1,.16,.1,L.skin);
  if(tattoo){box(m,0,-.2,0,.104,.12,.104,'#4a4446');box(m,0,-.25,.052,.05,.05,.004,'#e9dccb')}
  tr(0,-.3,0);rx(-el);
  box(m,0,-.13,0,.09,.26,.09,L.skin);
  if(tattoo){box(m,0,-.08,0,.094,.06,.094,'#3a3436');box(m,0,-.17,0,.094,.04,.094,'#3a3436');box(m,0,-.12,.048,.04,.05,.004,'#efe6d8')}
  if(L.watch||(L.me&&side>0))box(m,0,-.23,0,.1,.035,.1,'#e5b53a',.25);
  tr(0,-.28,0);box(m,0,-.04,0,.08,.09,.06,L.skin);
  if(pose==='cup'){push();tr(0,-.02,.07);cyl(m,0,.05,0,.05,.16,10,'#f4f2ee');cyl(m,0,.135,0,.046,.01,10,'#7a2ab4',.3);pop()}
  if(pose==='gun'){box(m,0,-.06,.08,.03,.05,.2,'#151515');box(m,0,-.1,.02,.03,.08,.04,'#151515')}
  if(pose==='phone'){box(m,0,-.02,.03,.06,.12,.015,'#111');box(m,0,-.02,.038,.05,.1,.002,'#3a6ea8',.6)}
  pop()}
function person(m,L,o,t){ // o: x,z,rot,arms[l,r],mouth,eyes,turn,bob
  push();tr(o.x,0,o.z);ry(o.rot||0);
  const bob=Math.abs(Math.sin(t*Math.PI*93/60))*.025*(o.dance?2:1);tr(0,bob,0);
  // piernas
  const wk=o.walk?Math.sin(t*7):0;
  for(const s of [-1,1]){push();tr(s*.1,.88,0);rx(wk*.4*s);box(m,0,-.43,0,.17,.86,.19,L.jeans);
    if(L.me){box(m,0,-.5,.096,.12,.04,.004,'#eee8dc')}
    box(m,0,-.85,.05,.19,.11,.32,L.shoe);
    if(L.me){box(m,.03,-.8,.12,.04,.03,.04,'#8f0d12');box(m,-.04,-.83,.0,.03,.03,.03,'#8f0d12')}
    pop()}
  box(m,0,.9,0,.38,.08,.23,'#151515');
  // torso
  hexa(m,[[-.18,.92,-.11],[.18,.92,-.11],[.18,.92,.11],[-.18,.92,.11],[-.24,1.43,-.12],[.24,1.43,-.12],[.24,1.43,.12],[-.24,1.43,.12]],L.tee);
  if(L.me){// cadena y cruz
    for(let i=-3;i<=3;i++)box(m,i*.025,1.4-Math.abs(i)*.012-.02,.122,.03,.008,.006,'#e5b53a',.3);
    box(m,0,1.31,.124,.016,.07,.006,'#e5b53a',.4);box(m,0,1.325,.124,.045,.014,.006,'#e5b53a',.4)}
  arm(m,-1,L,o.armR||'down',t,L.tattoo);arm(m,1,L,o.armL||'down',t,false);
  // cabeza
  push();tr(0,1.47,0);ry(o.turn||0);rz(Math.sin(t*1.1+o.x)*.03);
  box(m,0,.02,0,.1,.08,.1,L.skin);
  const hy=.17;box(m,0,hy,0,.24,.28,.25,L.skin);
  box(m,-.13,hy,0,.03,.08,.07,L.skin);box(m,.13,hy,0,.03,.08,.07,L.skin);
  box(m,0,hy-.12,.0,.2,.05,.22,L.skinD||L.skin);
  // ojos
  const red=o.eyes==='red',blink=((t+o.x*1.7)%3.6)<.1;
  for(const s of [-1,1]){
    if(blink){box(m,s*.055,hy+.02,.127,.065,.012,.004,L.skinD||L.skin)}
    else{box(m,s*.055,hy+.02,.126,.065,.03,.004,'#f4efe8');box(m,s*.055,hy+.02,.129,.028,.028,.004,red?'#ff2020':'#4a3420',red?2.2:0);
      if(red)box(m,s*.055,hy+.032,.131,.068,.012,.004,L.skinD||L.skin)}
    box(m,s*.06,hy+.06,.127,.08,.022,.006,L.hair)}
  if(L.me)box(m,.075,hy+.06,.131,.01,.024,.004,L.skin);
  box(m,0,hy-.02,.135,.04,.07,.03,L.skinD||L.skin);
  const mo=o.mouth||0;box(m,0,hy-.085,.126,.08,.016+mo*.035,.004,mo>.05?'#3a1410':'#a1645a');
  // pelo y gorras
  box(m,0,hy+.17,0,.26,.07,.27,L.hair);box(m,0,hy+.115,.118,.25,.05,.03,L.hair);
  box(m,-.123,hy+.08,-.02,.02,.12,.22,L.hair);box(m,.123,hy+.08,-.02,.02,.12,.22,L.hair);box(m,0,hy+.1,-.125,.25,.16,.02,L.hair);
  if(L.hat==='cap'){box(m,0,hy+.2,0,.27,.1,.28,L.hatCol);box(m,0,hy+.155,.19,.22,.02,.13,L.hatCol)}
  if(L.hat==='beanie'){box(m,0,hy+.19,0,.27,.13,.28,L.hatCol);box(m,0,hy+.13,0,.275,.04,.285,L.hatCol)}
  pop();pop()}

// ---------- escena estática
let STATIC=null,TEXM=[];
function buildCanxa(){
  const m=new Mesh();
  // suelo: losetas para que la luz forme manchas
  for(let x=-30;x<30;x+=2)for(let z=-40;z<20;z+=2){const inCourt=x>=-8&&x<8&&z>=-12&&z<12;
    const v=.9+.1*Math.sin(x*3.1+z*7.7);const col=inCourt?[.42*v,.2*v,.17*v]:[.17*v,.16*v,.18*v];
    m.quad(P(x,0,z+2),P(x+2,0,z+2),P(x+2,0,z),P(x,0,z),col)}
  const ln=(x,z,w,d)=>box(m,x,.005,z,w,.01,d,'#d8d2c4');
  ln(0,-12,16,.08);ln(0,12,16,.08);ln(-8,0,.08,24);ln(8,0,.08,24);ln(0,0,16,.08);
  for(let a=0;a<16;a++){const t0=a/16*Math.PI,t1=(a+1)/16*Math.PI;const x0=Math.cos(t0)*5.5,z0=-12+Math.sin(t0)*5.5,x1=Math.cos(t1)*5.5,z1=-12+Math.sin(t1)*5.5;
    push();tr((x0+x1)/2,.006,(z0+z1)/2);E3.ry(-Math.atan2(z1-z0,x1-x0));box(m,0,0,0,Math.hypot(x1-x0,z1-z0),.01,.08,'#d8d2c4');pop()}
  // muros
  box(m,0,2,-14,32,4,.5,'#5a5c63');box(m,-12,2,-4,.5,4,20,'#4e5057');box(m,12,2,-4,.5,4,20,'#4e5057');
  for(let x=-15;x<=15;x+=2.5)box(m,x,4.6,-14,.06,1.2,.06,'#333');box(m,0,5.2,-14,32,.05,.05,'#333');
  // canasta
  box(m,0,1.6,-12.6,.18,3.2,.18,'#444');box(m,0,3.25,-12.1,1.8,1.05,.06,'#e8e8e8');box(m,0,3.1,-12.06,.6,.45,.02,'#c22',.2);
  for(let a=0;a<12;a++){const an=a/12*Math.PI*2;box(m,Math.cos(an)*.23,3.0,-11.75+Math.sin(an)*.23,.07,.03,.07,'#e0621c')}
  // focos
  for(const x of [-10,10]){box(m,x,4,-9,.2,8,.2,'#2a2a2a');box(m,x+(x<0?.5:-.5),8,-9,1.2,.35,.6,'#3a3a3a');box(m,x+(x<0?.5:-.5),7.8,-8.75,1.0,.12,.1,'#fff6d8',3)}
  // bancos, papelera
  for(const z of [-6,2]){box(m,-10.8,.45,z,.5,.08,2.2,'#6a4a2a');box(m,-10.8,.22,z-.9,.4,.44,.08,'#222');box(m,-10.8,.22,z+.9,.4,.44,.08,'#222')}
  cyl(m,10.8,.45,4,.3,.9,10,'#2f4a2f');
  // edificios alrededor
  const bld=[];
  for(let i=0;i<9;i++){const x=-28+i*7,h=10+((i*37)%5)*4,z=-24-((i*13)%3)*4;box(m,x,h/2,z,6,h,6,'#191621');bld.push([x,h,z])}
  for(const [x,z,h] of [[-24,-2,14],[-24,8,9],[24,-4,16],[24,8,10]]){box(m,x,h/2,z,6,h,8,'#191621');bld.push([x,h,z,true])}
  // vehículos aparcados
  push();tr(-6.2,0,-10.2);ry(.2);moto(m,'#c22a2a');pop();
  push();tr(6.4,0,-10);ry(Math.PI-.2);moto(m,'#2a5caa');pop();
  push();tr(-4,0,-10.4);ry(.1);quad4(m,'#e0a020');pop();
  push();tr(4.2,0,-10.6);ry(Math.PI-.1);quad4(m,'#2b8a3e');pop();
  push();tr(-15.5,0,-6);ry(Math.PI/2);carSUV(m,'#c9a032');pop();
  push();tr(15.5,0,-3);ry(-Math.PI/2);carSedan(m,'#1b1c1f');pop();
  push();tr(15.5,0,4);ry(-Math.PI/2);carSedan(m,'#4b5f78',4.5);pop();
  STATIC=E3.bake(m);
  // texturas: graffitis y ventanas
  const g1=new Mesh();g1.tex=graffitiTex(['WHO IS','THIS?'],'#7ff7ff','#2b7dff','#c22a9a');push();tr(-11.74,2.2,-6);ry(Math.PI/2);decal(g1,0,0,0,7.5,3.75,.35);pop();
  const g2=new Mesh();g2.tex=graffitiTex(['SAMARROS'],'#fff47a','#ff7a24','#d32323');push();tr(6.2,2.3,-13.74);decal(g2,0,0,0,8.6,4.3,.35);pop();
  const g3=new Mesh();g3.tex=graffitiTex(['ALM','ZK46'],'#7aff7a','#2b8a3e','#222');push();tr(-8.5,1.6,-13.74);decal(g3,0,0,0,3.6,1.8,.2);pop();
  const wins=[];for(let k=0;k<3;k++){const w=new Mesh();w.tex=windowsTex(k);wins.push(w)}
  bld.forEach(([x,h,z,side],i)=>{const w=wins[i%3];push();if(side){tr(x+(x<0?3.01:-3.01),h/2,z);ry(x<0?Math.PI/2:-Math.PI/2);decal(w,0,0,0,7.6,h*.95,1)}else{tr(x,h/2,z+3.01);decal(w,0,0,0,5.6,h*.95,1)}pop()});
  TEXM=[g1,g2,g3,...wins].map(E3.bake);
}

// ---------- cámara y dirección del estribillo 2 (53.2–62.55)
const BAR3=2.55419,T0=53.2;
function lerp(a,b,u){return a.map((v,i)=>v+(b[i]-v)*u)}
function ease3(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
function camAt(t){const s=Math.floor((t-T0)/BAR3),u=((t-T0)-s*BAR3)/BAR3;
  if(s<=0)return {eye:lerp([-1,7,17],[3,4,12],ease3(u)),target:[0,1.4,-3],fov:.95,shot:0};
  if(s===1)return {eye:lerp([.6,1.72,2.9],[.35,1.68,2.0],ease3(u)),target:[0,1.52,0],fov:.62,shot:1};
  if(s===2){const a=-.9+1.5*ease3(u);return {eye:[Math.sin(a)*6,.9,Math.cos(a)*6],target:[0,1.3,-.5],fov:.9,shot:2}}
  return {eye:lerp([7.5,2.6,5.5],[6.2,2.4,7.5],ease3(u)),target:[-5,1.1,-5],fov:.85,shot:3}}
function crewPose(i,t,shot){const sh=shot===3;
  const talkIdx=Math.floor(t*1.2)%4;
  return {armR:sh?'gun':(i%2?'cup':'smoke'),armL:sh?'down':(i===talkIdx?'talk':'down'),mouth:(!sh&&i===talkIdx)?Math.abs(Math.sin(t*10)):0,turn:sh?0:(i<2?.35:-.35)}}
function draw3D(t){
  if(!STATIC)buildCanxa();
  const cam=camAt(t),chorus=true;
  const flick=.9+.1*Math.sin(t*23);
  const vp=E3.frame({eye:cam.eye,target:cam.target,fov:cam.fov,amb:[.16,.15,.24],sunD:[.3,-.8,-.4],sunC:[.18,.2,.32],
    lights:[[[-9.5,7.6,-8.4],[1.6*flick,1.45*flick,1.1*flick]],[[9.5,7.6,-8.4],[1.6,1.45,1.1]],[[0,3,4],[.35,.3,.4]],[[-15,2,-6],[.6,.4,.15]],[[1.5,2.5,-12],[.5,.25,.2]],[[0,1.8,2.5],[.25,.2,.2]]],
    fog:[18,70,[.09,.07,.16]]});
  E3.drawMesh(STATIC);
  const dyn=new Mesh();
  const pos=[[-1.6,-1.2],[-.85,-.6],[.85,-.6],[1.6,-1.2]];
  CREW.forEach((L,i)=>{const p=crewPose(i,t+i*.4,cam.shot);person(dyn,L,{x:pos[i][0],z:pos[i][1],rot:cam.shot===3?-Math.PI/2+i*.06:(i<2?.25:-.25),...p,dance:true},t+i*.3)});
  const sing=Math.abs(Math.sin(t*9.7));
  person(dyn,LOOK_ME,{x:0,z:0,rot:0,armR:'smoke',armL:'cup',mouth:sing,eyes:chorus?'red':'dark',dance:true},t);
  // yonkis huyendo al fondo en el tiroteo
  if(cam.shot===3){const k=(t-T0-3*BAR3)/1.7;for(let j=0;j<3;j++){const yl={skin:'#c9b49a',skinD:'#a8957c',hair:'#3a3a30',tee:['#6b6b60','#5a4a3a','#4a5a4a'][j],jeans:'#3a3a30',shoe:'#333',hat:null};person(dyn,yl,{x:-9.3+j*.5,z:-12+k*10-j*1.3,rot:0,walk:true,armR:'up',armL:'up'},t*1.6+j)}}
  E3.drawMesh(dyn);
  E3.depthWrite(false);TEXM.forEach(E3.drawMesh);E3.depthWrite(true);
  return {vp,cam};
}
