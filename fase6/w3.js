// ================= MUNDO 3D: piezas, personajes y escenas =================
const W3=(function(){
const {Mesh,box,hexa,cyl,decal,push,pop,tr,ry,rx,rz,P}=E3;
const PI=Math.PI;
const ME={skin:'#e3b596',skinD:'#c18c6a',hair:'#3a2415',tee:'#161515',jeans:'#86a4c8',shoe:'#f2f0ec',tattoo:true,me:true};
const CREW=[
 {skin:'#c48a64',skinD:'#9a6644',hair:'#111111',tee:'#f2f2f2',jeans:'#2a2a2e',shoe:'#1a1a1a',hat:'cap',hatCol:'#111111'},
 {skin:'#e0b090',skinD:'#b88a6a',hair:'#1a1410',tee:'#6e1a22',jeans:'#5a6a80',shoe:'#f2f2f2',hat:'beanie',hatCol:'#555555'},
 {skin:'#8a5a3a',skinD:'#6a4028',hair:'#0d0b0a',tee:'#25344f',jeans:'#2a2a2a',shoe:'#f2f2f2',hat:'cap',hatCol:'#eeeeee'},
 {skin:'#d8a888',skinD:'#b08060',hair:'#0d0b0a',tee:'#3a3a3a',jeans:'#86a4c8',shoe:'#c22a2a',hat:null}];
const YONKI=j=>({skin:'#c9b49a',skinD:'#a8957c',hair:'#3a3a30',tee:['#6b6b60','#5a4a3a','#4a5a4a'][j%3],jeans:'#3a3a30',shoe:'#333',hat:j%2?'beanie':null,hatCol:'#4a4a40'});
const MAFIA=j=>({skin:['#e8c09a','#d9ae88','#c99a74'][j%3],skinD:'#b8906c',hair:'#0b0b0b',tee:'#1c1c22',jeans:'#141414',shoe:'#0a0a0a',suit:true,shades:true});

// ---------- texturas
function canvasTex(w,h,draw){const k=document.createElement('canvas');k.width=w;k.height=h;draw(k.getContext('2d'),w,h);return E3.texFrom(k)}
const TX={};
function tex(name,fn){if(!TX[name])TX[name]=fn();return TX[name]}
function graffitiTex(lines,top,bot,lineCol){return canvasTex(1024,512,(g,w,h)=>{
  const n=lines.length,size=n>1?190:(lines[0].length>6?200:240);g.textAlign='center';g.lineJoin='round';
  lines.forEach((s,i)=>{const y=h/2+(i-(n-1)/2)*size*1.02+size*.35;g.save();g.translate(w/2,y);g.rotate(-.04);
    g.font=`900 ${size}px "Archivo Black","Archivo",Impact,sans-serif`;g.lineWidth=size*.34;g.strokeStyle='#111';g.strokeText(s,0,0);
    g.lineWidth=size*.2;g.strokeStyle=lineCol;g.strokeText(s,0,0);const gr=g.createLinearGradient(0,-size*.8,0,size*.1);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillText(s,0,0);
    g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-g.measureText(s).width/2,-size*.62,g.measureText(s).width,size*.06);g.restore()})})}
function windowsTex(seed,lit){return canvasTex(256,512,(g,w,h)=>{g.fillStyle='#14121c';g.fillRect(0,0,w,h);
  for(let y=10;y<h;y+=26)for(let x=8;x<w;x+=22){const r=Math.sin(seed*91+x*12.9+y*78.2)*43758.5;const v=r-Math.floor(r);
    g.fillStyle=v<.33?(lit||'#ffd78a'):v<.4?'#9fd2ff':'#221e2a';g.fillRect(x,y,12,15)}})}
function signTex(text,col,bg,font,vertical){return canvasTex(vertical?256:1024,vertical?1024:256,(g,w,h)=>{g.fillStyle=bg||'rgba(0,0,0,0)';g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=30;g.fillStyle=col;
  if(vertical){const n=[...text].length,sz=Math.min(200,900/n);g.font=`900 ${sz}px ${font||'"Noto Sans CJK JP","Noto Sans JP",sans-serif'}`;[...text].forEach((ch,i)=>g.fillText(ch,w/2,h/2+(i-(n-1)/2)*sz*1.05))}
  else{g.font=`900 150px ${font||'Anton,Impact,sans-serif'}`;g.fillText(text,w/2,h/2)}
  g.shadowBlur=0;g.strokeStyle=col;g.lineWidth=10;g.strokeRect(8,8,w-16,h-16)})}
function brickTex(){return canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3a3c42';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){const o=(y/32)%2?32:0;for(let x=-o;x<w;x+=64){const v=50+((x*7+y*13)%30);g.fillStyle=`rgb(${v},${v+3},${v+8})`;g.fillRect(x+2,y+2,60,28)}}})}
function poleTex(){return canvasTex(64,256,(g,w,h)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,w,h);g.fillStyle='#d22';for(let y=-64;y<h+64;y+=48){g.beginPath();g.moveTo(0,y);g.lineTo(w,y-32);g.lineTo(w,y-12);g.lineTo(0,y+20);g.fill()}})}

// ---------- vehículos
function wheel(m,x,y,z,r,rim,spin,style){cyl(m,x,y,z,r,.26,12,'#0f0f0f',0,'z');const zz=z+(z>0?.135:-.135);push();tr(x,y,zz);rz(spin||0);
  if(style==='steel'){cyl(m,0,0,0,r*.7,.02,10,'#8a8f94',0,'z');cyl(m,0,0,z>0?.012:-.012,r*.45,.02,10,'#b8bcc0',0,'z')}
  else{cyl(m,0,0,0,r*.66,.02,12,'#1a1a1a',0,'z');const n=style==='multi'?10:5;for(let k=0;k<n;k++){push();rz(k*PI*2/n);box(m,0,r*.32,0,r*(n>5?.07:.13),r*.6,.03,rim,-.6);pop()}cyl(m,0,0,z>0?.015:-.015,r*.14,.02,8,rim,-.6,'z')}
  pop()}
// matrículas (texturas) que se dibujan después de cada malla dinámica
const PL={};let NOPLATE=false;
function plateTex(s){return canvasTex(256,64,(g,w,h)=>{g.fillStyle='#f4f4ee';g.fillRect(0,0,w,h);g.fillStyle='#1a3aa8';g.fillRect(0,0,26,h);g.fillStyle='#111';g.font='900 40px Archivo,Anton,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2+12,h/2+2);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)})}
function plate(s,x,y,z,rot){if(NOPLATE)return;if(!PL[s]){PL[s]=new Mesh();PL[s].tex=tex('pl'+s,()=>plateTex(s))}push();tr(x,y,z);ry(rot);decal(PL[s],0,0,0,.52,.13,.15);pop()}
function flushPlates(){for(const k in PL){if(PL[k].v.length){E3.drawMesh(PL[k]);PL[k].v=[]}}}
function halo(m,x,y,z){cyl(m,x,y,z,.075,.03,10,'#dff3ff',3,'x');cyl(m,x+.005,y,z,.045,.03,10,'#2a3440',0,'x')}
function mirrors(m,x,y,hw,col){box(m,x,y,-hw-.08,.12,.08,.1,col,-1);box(m,x,y,hw+.08,.12,.08,.1,col,-1)}
// BYM 530-Dream: berlina negra 4 puertas
function carSedan(m,col,o){o=o||{};col='#0b0b0e';const len=4.9,hw=.92,sp=o.spin||0,G=-1.4;
  hexa(m,[[-len/2,.32,-hw],[len/2,.32,-hw],[len/2,.32,hw],[-len/2,.32,hw],[-len/2+.05,.86,-hw],[len/2-.08,.76,-hw],[len/2-.08,.76,hw],[-len/2+.05,.86,hw]],col,G);
  hexa(m,[[len*.18,.76,-hw+.05],[len/2-.08,.76,-hw+.05],[len/2-.08,.76,hw-.05],[len*.18,.76,hw-.05],[len*.18,.86,-hw+.1],[len/2-.15,.8,-hw+.1],[len/2-.15,.8,hw-.1],[len*.18,.86,hw-.1]],col,G);
  const y0=.86,y1=1.42;
  if(o.open){box(m,-len*.08,y1,0,len*.3,.05,hw*2-.3,col,G);for(const x of [-len*.27,-len*.08,len*.12])for(const z of [-hw+.12,hw-.12])box(m,x,(y0+y1)/2,z,.07,y1-y0,.06,'#111')}
  else hexa(m,[[-len*.3,y0,-hw+.06],[len*.17,y0,-hw+.06],[len*.17,y0,hw-.06],[-len*.3,y0,hw-.06],[-len*.2,y1,-hw+.16],[len*.03,y1,-hw+.16],[len*.03,y1,hw-.16],[-len*.2,y1,hw-.16]],'#101820',-1.6);
  box(m,-.05,.58,-hw-.005,.02,.5,.01,'#050505');box(m,-.05,.58,hw+.005,.02,.5,.01,'#050505');
  box(m,len/2+.01,.6,-.12,.03,.16,.13,'#111');box(m,len/2+.01,.6,.12,.03,.16,.13,'#111');box(m,len/2,.6,0,.02,.2,.38,'#cfd3d6',-1);
  halo(m,len/2,.68,-hw+.25);halo(m,len/2,.68,-hw+.42);halo(m,len/2,.68,hw-.25);halo(m,len/2,.68,hw-.42);
  box(m,-len/2,.72,-hw+.28,.04,.12,.38,'#ff2020',1.6);box(m,-len/2,.72,hw-.28,.04,.12,.38,'#ff2020',1.6);
  for(const z of [-.6,-.48,.48,.6])cyl(m,-len/2-.03,.34,z,.045,.12,8,'#bbb',0,'x');
  mirrors(m,len*.15,.98,hw,col);
  for(const [x,z] of [[-len*.31,-hw],[len*.3,-hw],[-len*.31,hw],[len*.3,hw]])wheel(m,x,.34,z,.34,'#c9cdd2',sp,'multi');
  plate('530-DREAM',-len/2-.03,.5,0,-PI/2);plate('530-DREAM',len/2+.03,.42,0,PI/2)}
// BYM 330-Dizzy: coupé negro
function carCoupe(m,col,o){o=o||{};col='#0a0a0c';const len=4.6,hw=.91,sp=o.spin||0,G=-1.5;
  hexa(m,[[-len/2,.3,-hw],[len/2,.3,-hw],[len/2,.3,hw],[-len/2,.3,hw],[-len/2+.05,.84,-hw],[len/2-.1,.72,-hw],[len/2-.1,.72,hw],[-len/2+.05,.84,hw]],col,G);
  hexa(m,[[-len*.32,.84,-hw+.08],[len*.15,.8,-hw+.08],[len*.15,.8,hw-.08],[-len*.32,.84,hw-.08],[-len*.17,1.3,-hw+.18],[-.08,1.3,-hw+.18],[-.08,1.3,hw-.18],[-len*.17,1.3,hw-.18]],'#101820',-1.6);
  box(m,-len/2+.1,.88,0,.16,.05,hw*1.7,col,G);
  box(m,len/2+.01,.56,-.12,.03,.15,.13,'#111');box(m,len/2+.01,.56,.12,.03,.15,.13,'#111');box(m,len/2,.56,0,.02,.19,.38,'#cfd3d6',-1);
  halo(m,len/2-.02,.64,-hw+.24);halo(m,len/2-.02,.64,-hw+.4);halo(m,len/2-.02,.64,hw-.24);halo(m,len/2-.02,.64,hw-.4);
  box(m,len/2+.02,.33,0,.05,.06,hw*1.8,'#111');
  box(m,-len/2,.7,-hw+.3,.04,.1,.42,'#ff2020',1.6);box(m,-len/2,.7,hw-.3,.04,.1,.42,'#ff2020',1.6);box(m,-len/2-.02,.33,0,.05,.08,hw*1.6,'#141414');
  for(const z of [-.62,-.5,.5,.62])cyl(m,-len/2-.03,.32,z,.045,.12,8,'#bbb',0,'x');
  mirrors(m,len*.13,.92,hw,col);
  for(const [x,z] of [[-len*.31,-hw],[len*.31,-hw],[-len*.31,hw],[len*.31,hw]])wheel(m,x,.34,z,.34,'#3a3d42',sp,'five');
  plate('330-DIZZY',-len/2-.03,.5,0,-PI/2);plate('330-DIZZY',len/2+.04,.38,0,PI/2)}
// PORKER Cayenne-Gold
function carSUV(m,col,o){o=o||{};col='#c9a032';const len=4.8,hw=.98,sp=o.spin||0,G=-.9;
  hexa(m,[[-len/2,.5,-hw],[len/2,.5,-hw],[len/2,.5,hw],[-len/2,.5,hw],[-len/2,1.12,-hw],[len/2-.05,1.0,-hw],[len/2-.05,1.0,hw],[-len/2,1.12,hw]],col,G);
  for(const z of [-.45,.45])hexa(m,[[len*.2,1.0,z-.18],[len/2-.06,.98,z-.18],[len/2-.06,.98,z+.18],[len*.2,1.0,z+.18],[len*.2,1.08,z-.14],[len/2-.12,1.04,z-.14],[len/2-.12,1.04,z+.14],[len*.2,1.08,z+.14]],col,G);
  const y0=1.12,y1=1.75;
  if(o.open){box(m,-.55,y1,0,2.3,.06,hw*2-.2,col,G);for(const x of [-len/2+.3,-.6,.45])for(const z of [-hw+.1,hw-.1])box(m,x,(y0+y1)/2,z,.08,y1-y0,.07,'#111')}
  else hexa(m,[[-len/2+.1,y0,-hw+.06],[len*.2,1.08,-hw+.06],[len*.2,1.08,hw-.06],[-len/2+.1,y0,hw-.06],[-len/2+.4,y1,-hw+.14],[len*.03,y1,-hw+.14],[len*.03,y1,hw-.14],[-len/2+.4,y1,hw-.14]],'#101820',-1.6);
  box(m,-.6,y1+.05,-hw+.2,2.4,.04,.05,'#888',-1);box(m,-.6,y1+.05,hw-.2,2.4,.04,.05,'#888',-1);
  box(m,len/2+.01,.68,0,.03,.2,1.2,'#111');for(const z of [-.55,0,.55])box(m,len/2+.015,.68,z,.02,.16,.32,'#050505');
  for(const z of [-hw+.28,hw-.28]){box(m,len/2-.02,.92,z,.06,.16,.32,'#e8e4d6',.6);cyl(m,len/2,.92,z,.07,.03,10,'#fff3c8',2.4,'x')}
  box(m,-len/2,1.0,-hw+.25,.04,.16,.34,'#ff2020',1.6);box(m,-len/2,1.0,hw-.25,.04,.16,.34,'#ff2020',1.6);box(m,-len/2-.01,1.0,0,.03,.06,1.0,'#7a0a0a',.4);
  for(const z of [-.55,-.42,.42,.55])cyl(m,-len/2-.03,.55,z,.05,.12,8,'#bbb',0,'x');
  mirrors(m,len*.18,1.2,hw,col);
  for(const [x,z] of [[-len*.3,-hw],[len*.3,-hw],[-len*.3,hw],[len*.3,hw]])wheel(m,x,.42,z,.42,'#d4b048',sp,'multi');
  plate('PORKER',-len/2-.03,.78,0,-PI/2);plate('PORKER',len/2+.03,.5,0,PI/2)}
// TOY-OFF Simpleton: compacto azul, sencillo
function carToyOff(m,col,o){o=o||{};col='#2d5bc4';const len=4.2,hw=.86,sp=o.spin||0,G=-.35;
  hexa(m,[[-len/2,.3,-hw],[len/2,.3,-hw],[len/2,.3,hw],[-len/2,.3,hw],[-len/2+.02,.86,-hw],[len/2-.1,.76,-hw],[len/2-.1,.76,hw],[-len/2+.02,.86,hw]],col,G);
  const y0=.86,y1=1.5;
  if(o.open){box(m,-.35,y1,0,2.1,.05,hw*2-.2,col,G);for(const x of [-len/2+.15,-.4,len*.15])for(const z of [-hw+.1,hw-.1])box(m,x,(y0+y1)/2,z,.07,y1-y0,.06,'#222')}
  else hexa(m,[[-len/2+.05,y0,-hw+.06],[len*.18,y0,-hw+.06],[len*.18,y0,hw-.06],[-len/2+.05,y0,hw-.06],[-len/2+.12,y1,-hw+.12],[-.1,y1,-hw+.12],[-.1,y1,hw-.12],[-len/2+.12,y1,hw-.12]],'#1a2430',-.8);
  box(m,-len/2+.4,y1+.25,hw-.3,.015,.5,.015,'#222');
  box(m,len/2+.01,.58,0,.03,.1,.5,'#3a3a3a');box(m,len/2,.4,0,.04,.14,hw*1.9,'#4a4a4a');
  box(m,len/2-.02,.66,-hw+.22,.04,.12,.26,'#f2f0e6',1.4);box(m,len/2-.02,.66,hw-.22,.04,.12,.26,'#f2f0e6',1.4);
  box(m,-len/2,.7,-hw+.2,.04,.14,.22,'#ff2020',1.4);box(m,-len/2,.7,hw-.2,.04,.14,.22,'#ff2020',1.4);box(m,-len/2,.4,0,.04,.14,hw*1.9,'#4a4a4a');
  cyl(m,-len/2-.02,.3,.5,.025,.08,6,'#888',0,'x');
  box(m,len*.12,.9,-hw-.06,.08,.06,.07,'#222');box(m,len*.12,.9,hw+.06,.08,.06,.07,'#222');
  for(const [x,z] of [[-len*.31,-hw],[len*.31,-hw],[-len*.31,hw],[len*.31,hw]])wheel(m,x,.3,z,.3,'#aaa',sp,'steel');
  plate('TOY-OFF',-len/2-.03,.52,0,-PI/2);plate('TOY-OFF',len/2+.03,.52,0,PI/2)}
function tuned(m,col,glow,o){o=o||{};const hw=.95,len=4.4;// deportivo tuneado, delante = -z
  push();ry(PI/2);
  hexa(m,[[-len/2,.22,-hw],[len/2,.22,-hw],[len/2,.22,hw],[-len/2,.22,hw],[-len/2+.05,.72,-hw],[len/2-.15,.62,-hw],[len/2-.15,.62,hw],[-len/2+.05,.72,hw]],col);
  hexa(m,[[-len*.28,.72,-hw+.12],[len*.12,.68,-hw+.12],[len*.12,.68,hw-.12],[-len*.28,.72,hw-.12],[-len*.18,1.08,-hw+.2],[-.02,1.08,-hw+.2],[-.02,1.08,hw-.2],[-len*.18,1.08,hw-.2]],'#121a24');
  box(m,-len/2+.15,1.05,0,.3,.05,hw*2.1,'#111');box(m,-len/2+.2,.85,-hw+.2,.06,.35,.06,'#111');box(m,-len/2+.2,.85,hw-.2,.06,.35,.06,'#111');
  box(m,-len/2,.55,-hw+.3,.04,.12,.45,'#ff1a2a',2.5);box(m,-len/2,.55,hw-.3,.04,.12,.45,'#ff1a2a',2.5);
  box(m,-len/2-.01,.42,0,.03,.12,.5,'#eeeee0',.4);
  cyl(m,-len/2-.05,.3,-.35,.07,.12,8,'#999',0,'x');cyl(m,-len/2-.05,.3,.35,.07,.12,8,'#999',0,'x');
  box(m,len/2,.5,-hw+.3,.04,.08,.4,'#dff3ff',2.5);box(m,len/2,.5,hw-.3,.04,.08,.4,'#dff3ff',2.5);
  for(const [x,z] of [[-len*.32,-hw],[len*.32,-hw],[-len*.32,hw],[len*.32,hw]])wheel(m,x,.33,z,.33,'#c9cdd2',o.spin||0);
  box(m,0,.08,0,len*.9,.01,hw*2.1,glow,2.5);
  pop()}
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

// ---------- personaje
function arm(m,side,L,pose,t,tattoo){
  push();tr(side*.27,1.37,0);
  let ax=.08,az=side*.12,el=.25,ay=0;
  if(pose==='cup'){ax=-.35;el=1.75;az=side*.05}
  if(pose==='smoke'){ax=-.25;el=2.35;az=side*-.05}
  if(pose==='gun'||pose==='rifle'){ax=-1.5;el=0;az=side*.05;ay=side*-.2}
  if(pose==='phone'){ax=-.1;el=2.75;az=side*.55}
  if(pose==='up'){ax=-2.6+Math.sin(t*6)*.2;el=.3;az=side*.2}
  if(pose==='talk'){ax=-.3;el=1.2+Math.sin(t*5)*.4;az=side*.1}
  if(pose==='run'){ax=Math.sin(t*8+(side>0?PI:0))*.8;el=1.2}
  ry(ay);rx(ax);rz(az);
  box(m,0,-.07,0,.14,.16,.14,L.tee);box(m,0,-.22,0,.1,.16,.1,L.suit?L.tee:L.skin);
  if(tattoo){box(m,0,-.2,0,.104,.12,.104,'#4a4446');box(m,0,-.25,.052,.05,.05,.004,'#e9dccb')}
  tr(0,-.3,0);rx(-el);
  box(m,0,-.13,0,.09,.26,.09,L.suit?L.tee:L.skin);
  if(tattoo){box(m,0,-.08,0,.094,.06,.094,'#3a3436');box(m,0,-.17,0,.094,.04,.094,'#3a3436');box(m,0,-.12,.048,.04,.05,.004,'#efe6d8')}
  if(L.me&&side>0)box(m,0,-.23,0,.1,.035,.1,'#e5b53a',.25);
  tr(0,-.28,0);box(m,0,-.04,0,.08,.09,.06,L.skin);
  if(pose==='cup'){push();tr(0,-.02,.07);cyl(m,0,.05,0,.05,.16,10,'#f4f2ee');cyl(m,0,.135,0,.046,.01,10,'#7a2ab4',.4);pop()}
  if(pose==='smoke'){box(m,0,.0,.07,.012,.012,.09,'#eee');box(m,0,0,.12,.016,.016,.012,'#ff6a2a',2)}
  if(pose==='gun'){box(m,0,-.06,.08,.03,.05,.2,'#151515');box(m,0,-.1,.02,.03,.08,.04,'#151515')}
  if(pose==='rifle'){box(m,0,-.06,.25,.035,.06,.75,'#1a1a1a');box(m,0,-.13,.15,.03,.12,.05,'#1a1a1a');box(m,0,-.1,-.12,.04,.08,.2,'#3a2a1a')}
  if(pose==='phone'){box(m,0,-.02,.03,.06,.12,.015,'#111');box(m,0,-.02,.038,.05,.1,.002,'#3a6ea8',.6)}
  pop()}
// o: x,z,y,rot,armR,armL,mouth,eyes,turn,dance,walk,run,sit,fall,lean
function person(m,L,o,t){
  push();tr(o.x||0,o.y||0,o.z||0);ry(o.rot||0);
  if(o.fall){const k=Math.min(1,o.fall/.45);rx(-k*PI/2*.96)}
  if(o.lean)rx(o.lean);
  const bob=o.sit?0:Math.abs(Math.sin(t*PI*93/60))*.025*(o.dance?2:1);tr(0,bob,0);
  const run=o.run?Math.sin(t*11):0,wk=o.walk?Math.sin(t*7):0,sw=run||wk;
  if(o.sit){tr(0,-.4,0);
    for(const s of [-1,1]){push();tr(s*.1,.88,0);rx(-PI/2);box(m,0,-.23,0,.17,.48,.19,L.jeans);tr(0,-.46,0);rx(PI/2);box(m,0,-.22,0,.16,.45,.18,L.jeans);box(m,0,-.45,.05,.19,.11,.32,L.shoe);pop()}}
  else for(const s of [-1,1]){push();tr(s*.1,.88,0);rx(sw*(o.run?.9:.4)*s);box(m,0,-.43,0,.17,.86,.19,L.jeans);
    if(L.me)box(m,0,-.5,.096,.12,.04,.004,'#eee8dc');
    box(m,0,-.85,.05,.19,.11,.32,L.shoe);
    if(L.me){box(m,.03,-.8,.12,.04,.03,.04,'#8f0d12');box(m,-.04,-.83,.0,.03,.03,.03,'#8f0d12')}
    pop()}
  box(m,0,.9,0,.38,.08,.23,'#151515');
  hexa(m,[[-.18,.92,-.11],[.18,.92,-.11],[.18,.92,.11],[-.18,.92,.11],[-.24,1.43,-.12],[.24,1.43,-.12],[.24,1.43,.12],[-.24,1.43,.12]],L.tee);
  if(L.suit){hexa(m,[[-.05,1.2,.115],[.05,1.2,.115],[.05,1.2,.118],[-.05,1.2,.118],[-.11,1.43,.123],[.11,1.43,.123],[.11,1.43,.126],[-.11,1.43,.126]],'#f2f2f2');box(m,0,1.3,.127,.035,.2,.004,'#b01818')}
  if(L.me){for(let i=-3;i<=3;i++)box(m,i*.025,1.4-Math.abs(i)*.012-.02,.122,.03,.008,.006,'#e5b53a',.3);
    box(m,0,1.31,.124,.016,.07,.006,'#e5b53a',.4);box(m,0,1.325,.124,.045,.014,.006,'#e5b53a',.4)}
  const aR=o.run?'run':(o.armR||'down'),aL=o.run?'run':(o.armL||'down');
  arm(m,-1,L,aR,t,L.tattoo);arm(m,1,L,aL,t,false);
  push();tr(0,1.47,0);ry(o.turn||0);rz(Math.sin(t*1.1+(o.x||0))*.03);if(o.lookUp)rx(-o.lookUp);
  box(m,0,.02,0,.1,.08,.1,L.skin);
  const hy=.17;box(m,0,hy,0,.24,.28,.25,L.skin);
  box(m,-.13,hy,0,.03,.08,.07,L.skin);box(m,.13,hy,0,.03,.08,.07,L.skin);
  box(m,0,hy-.12,0,.2,.05,.22,L.skinD||L.skin);
  const red=o.eyes==='red',blink=((t+(o.x||0)*1.7)%3.6)<.1;
  for(const s of [-1,1]){
    if(blink||o.closed){box(m,s*.055,hy+.02,.127,.065,.012,.004,L.skinD||L.skin)}
    else{box(m,s*.055,hy+.02,.126,.065,.03,.004,'#f4efe8');box(m,s*.055,hy+.02,.129,.028,.028,.004,red?'#ff2020':'#4a3420',red?2.4:0);
      if(red)box(m,s*.055,hy+.032,.131,.068,.012,.004,L.skinD||L.skin)}
    box(m,s*.06,hy+.06,.127,.08,.022,.006,L.hair)}
  if(L.shades){box(m,0,hy+.02,.132,.2,.05,.01,'#050505')}
  if(o.tears){}
  if(L.me)box(m,.075,hy+.06,.131,.01,.024,.004,L.skin);
  box(m,0,hy-.02,.135,.04,.07,.03,L.skinD||L.skin);
  const mo=o.mouth||0;box(m,0,hy-.085,.126,.08,.016+mo*.035,.004,mo>.05?'#3a1410':'#a1645a');
  if(o.mask){box(m,0,hy+.02,0,.255,.3,.262,'#0e0e0e');box(m,0,hy+.02,.128,.17,.05,.004,L.skin);
    for(const s of [-1,1])box(m,s*.055,hy+.02,.131,.028,.028,.004,red?'#ff2020':'#4a3420',red?2.4:0)}
  else{box(m,0,hy+.17,0,.26,.07,.27,L.hair);box(m,0,hy+.115,.118,.25,.05,.03,L.hair);
    box(m,-.123,hy+.08,-.02,.02,.12,.22,L.hair);box(m,.123,hy+.08,-.02,.02,.12,.22,L.hair);box(m,0,hy+.1,-.125,.25,.16,.02,L.hair);
    if(L.hat==='cap'){box(m,0,hy+.2,0,.27,.1,.28,L.hatCol);box(m,0,hy+.155,.19,.22,.02,.13,L.hatCol)}
    if(L.hat==='beanie'){box(m,0,hy+.19,0,.27,.13,.28,L.hatCol);box(m,0,hy+.13,0,.275,.04,.285,L.hatCol)}}
  pop();pop()}
// asesinos de terror (diseños propios)
function killerHood(m,t){
  hexa(m,[[-.35,0,-.25],[.35,0,-.25],[.35,0,.25],[-.35,0,.25],[-.25,1.55,-.18],[.25,1.55,-.18],[.25,1.55,.18],[-.25,1.55,.18]],'#101014');
  hexa(m,[[-.2,1.5,-.2],[.2,1.5,-.2],[.2,1.5,.22],[-.2,1.5,.22],[-.08,2.1,-.1],[.08,2.1,-.1],[.08,2.1,.12],[-.08,2.1,.12]],'#0c0c10');
  box(m,0,1.72,.16,.2,.22,.06,'#020203');const g=.6+.4*Math.sin(t*5);box(m,-.05,1.74,.195,.03,.02,.01,'#78c8ff',2.5*g);box(m,.05,1.74,.195,.03,.02,.01,'#78c8ff',2.5*g);
  push();tr(.35,1.2,.1);rx(-.6);box(m,0,.3,0,.04,.9,.04,'#3a2a1a');tr(0,.75,0);for(let k=0;k<6;k++){push();rx(k*.28);box(m,0,0,.2,.03,.04,.12,'#c9cdd2');pop()}pop()}
function killerMask(m,t){
  hexa(m,[[-.3,0,-.2],[.3,0,-.2],[.3,0,.2],[-.3,0,.2],[-.26,1.5,-.15],[.26,1.5,-.15],[.26,1.5,.15],[-.26,1.5,.15]],'#1a1418');
  box(m,0,1.78,0,.3,.38,.3,'#e9e4da');box(m,-.07,1.8,.152,.06,.08,.004,'#111');box(m,.07,1.8,.152,.06,.08,.004,'#111');box(m,0,1.68,.152,.1,.015,.004,'#111');
  box(m,.04,1.9,.153,.012,.12,.004,'#5a5a5a');
  for(let k=0;k<10;k++)box(m,-.32-k*.06,1.0+Math.sin(k*.9+t*8)*.06-k*.03,.1,.05,.04,.03,'#8a8f94');
  box(m,-.3,1.3,0,.12,.4,.12,'#1a1418')}

// ---------- entorno
function tree(m,s){push();sc(s,s,s);cyl(m,0,1.5,0,.18,3,6,'#1a140e');
  for(let k=0;k<5;k++){push();tr(0,2+k*.4,0);ry(k*1.3);rz(.7);box(m,0,.6,0,.08,1.3,.08,'#1a140e');pop()}pop()}
const sc=E3.sc;
function pagoda(m,col){for(let i=0;i<5;i++){const w=6-i*.9,y=i*2.2;box(m,0,y+.8,0,w*.75,1.6,w*.75,col);
  hexa(m,[[-w/2-.6,y+1.6,-w/2-.6],[w/2+.6,y+1.6,-w/2-.6],[w/2+.6,y+1.6,w/2+.6],[-w/2-.6,y+1.6,w/2+.6],[-w/2+.2,y+2.2,-w/2+.2],[w/2-.2,y+2.2,-w/2+.2],[w/2-.2,y+2.2,w/2-.2],[-w/2+.2,y+2.2,w/2-.2]],'#2a1414')}
  cyl(m,0,12,0,.12,2.5,6,'#c9952a')}
function lantern(m,x,y,z){cyl(m,x,y,z,.28,.42,8,'#d42828',1.4);cyl(m,x,y+.24,z,.2,.06,8,'#f2b51e',.8);cyl(m,x,y-.24,z,.2,.06,8,'#f2b51e',.8)}
function groundTiles(m,x0,x1,z0,z1,step,colA,colB,gl_){const gg=gl_==null?-1.1:gl_;for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){const v=.9+.1*Math.sin(x*3.1+z*7.7);const c=colB&&colB(x,z)||colA;const wet=Math.sin(x*1.7+z*2.3)>.2?gg:gg*.3;m.quad(P(x,0,z+step),P(x+step,0,z+step),P(x+step,0,z),P(x,0,z),[c[0]*v,c[1]*v,c[2]*v],wet)}}


function speaker(m,x,z,ry_){push();tr(x,0,z);ry(ry_||0);for(let k=0;k<2;k++){box(m,0,.55+k*1.1,0,.9,1.05,.7,'#121214',-.4);cyl(m,0,.75+k*1.1,.36,.28,.03,12,'#2a2a2e',0,'z');cyl(m,0,.75+k*1.1,.375,.12,.02,10,'#555',-.8,'z');cyl(m,0,.33+k*1.1,.36,.1,.03,10,'#2a2a2e',0,'z')}pop()}
function barrel(m,x,z,fire){cyl(m,x,.45,z,.3,.9,10,'#5a3a2a',-.3);cyl(m,x,.2,z,.31,.05,10,'#3a2a1a');cyl(m,x,.7,z,.31,.05,10,'#3a2a1a');if(fire){box(m,x,1.0,z,.3,.3,.3,'#ff8a1e',3);box(m,x+.05,1.18,z,.16,.22,.16,'#ffd060',3)}}
function neon(m,x,y,z,w,h,d,col){box(m,x,y,z,w,h,d,col,3.2)}
// ================= ESCENAS =================
const S={};
// ---------- NOCTA (zapatillas blancas manchadas en callejón mojado)
function sneaker(m,side){const W='#efeff2',Wd='#d4d6da',G=.28,red='#7a0c0c';
  // largo en x (talón -x, puntera +x); ancho en z
  const N=14,L=.3,hf=u=>{const s=Math.max(0,(u-.42)/.58);return .062+.105*(1-Math.pow(s,1.6))},wf=u=>.104-Math.pow(Math.max(0,u-.6)/.4,2)*.035-(u<.08?(.08-u)*.25:0);
  box(m,0,.02,0,L+.006,.04,.112,Wd,.2);
  for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,x0=-L/2+u0*L,x1=-L/2+u1*L,h0=hf(u0),h1=hf(u1),w0=wf(u0)/2,w1=wf(u1)/2,t0=w0*.72,t1=w1*.72;
    hexa(m,[[x0,.04,-w0],[x1,.04,-w1],[x1,.04,w1],[x0,.04,w0],[x0,h0,-t0],[x1,h1,-t1],[x1,h1,t1],[x0,h0,t0]],W,G);
    // crestas onduladas a los lados
    for(let k=0;k<3;k++){const f=.3+k*.2,y=.04+(Math.min(h0,h1)-.04)*f+Math.sin(u0*7+k)*.006;if(y>Math.min(h0,h1)-.01)continue;const ww=(w0+w1)/2*(1-f*.28)+.003;
      for(const s of [-1,1])box(m,(x0+x1)/2,y,s*ww,(x1-x0)*1.02,.006,.006,'#ffffff',-3)}}
  // cámara de aire en el talón
  for(const s of [-1,1])box(m,-.09,.025,s*.057,.07,.022,.003,'#aeb8c0',-4);
  // cuello / boca del zapato
  box(m,-.1,.168,0,.07,.006,.05,'#bfc1c6');push();tr(-.055,.17,0);rz(-.35);box(m,0,0,0,.05,.008,.05,'#f6f6f8',-1);pop();
  for(let i=0;i<5;i++){const x=-.03+i*.022;push();tr(x,hf((x+L/2)/L)+.003,0);ry(i%2?.5:-.5);box(m,0,0,0,.008,.006,.06,'#f7f7f7');pop()}
  push();tr(.04,.004,.07*side);ry(-side*1.1);box(m,.08,0,0,.18,.006,.008,'#f0f0f0');pop();
  push();tr(.0,.004,-.06*side);ry(side*.4);box(m,.07,0,0,.14,.006,.008,'#f0f0f0');pop();
  // goterones y salpicaduras
  [[-.02,.12,.06],[.04,.1,.045],[-.07,.13,.04],[.08,.085,.025],[-.11,.11,.05]].forEach(([x,y,l])=>{for(const s of [-1,1]){const u=(x+L/2)/L,ww=wf(u)/2*.9+.004;box(m,x,y,s*ww,.01,.01,.004,red,-1.5);box(m,x+.002,y-l/2,s*ww,.005,l,.004,red,-1.5)}});
  for(let j=0;j<16;j++){const a=Math.sin(j*12.9+side)*43758.5,b=Math.sin(j*78.2+side*3)*43758.5;const u=a-Math.floor(a),v=b-Math.floor(b);const x=-.12+u*.25;
    box(m,x,hf((x+L/2)/L)-.004,(v-.5)*.05,.006,.006,.006,red,-1.5)}
}
const noctaSet=mk('nocta',()=>{const m=new Mesh();
  groundTiles(m,-4,4,-40,3,.5,[.11,.11,.13],null,-1.6);
  box(m,-2.6,.07,-18,1.6,.14,44,'#2a2a2e');box(m,2.6,.07,-18,1.6,.14,44,'#2a2a2e');
  for(let z=-38;z<2;z+=4){for(const s of [-1,1]){const x=s*3.5;box(m,x,3,z,.2,6,4,['#2c2226','#262a30','#30262a'][((z/4)|0)&1+ (s>0?1:0)]);
    if(((z/4)|0)%2===0){box(m,x-s*.12,1.2,z,.04,2.2,2.6,'#3a3c40',-.6);for(let k=0;k<11;k++)box(m,x-s*.15,.2+k*.2,z,.02,.02,2.6,'#26282c')}
    else{box(m,x-s*.12,1.4,z,.04,1.6,2.2,s>0?'#2a1418':'#14242a',1.2)}}}
  // bolsas de basura y contenedores
  [[-2.4,-4],[2.3,-9],[-2.2,-14],[2.4,-20]].forEach(([x,z],j)=>{box(m,x,.25,z,.6,.5,.5,'#111114',-.8);box(m,x+.2,.18,z+.4,.4,.36,.4,'#18181c',-.8)});
  box(m,2.5,.6,-24,1.2,1.2,1.6,'#1d3a2a',-.6);
  // coche aparcado al fondo
  push();tr(1.7,0,-14);ry(PI/2);carSedan(m,'',{});pop();
  // neones
  neon(m,-3.38,3.2,-6,.05,.5,1.6,'#ff2a4a');neon(m,3.38,3.0,-11,.05,.6,1.2,'#2af0ff');neon(m,-3.38,3.4,-17,.05,.4,1.0,'#ff3ad0');neon(m,3.38,3.6,-26,.05,.5,1.4,'#ff2a4a');
  for(let z=-30;z<0;z+=10)cyl(m,0,6.4,z,.15,.1,8,'#ffe0a0',2.5);
  // cristales rotos y charco rojo
  for(let j=0;j<26;j++){const a=Math.sin(j*45.1)*43758.5,b=Math.sin(j*17.7)*43758.5;const u=a-Math.floor(a),v=b-Math.floor(b);push();tr((u-.5)*1.6,.003,.5-v*2);ry(u*6);box(m,0,0,0,.012+v*.015,.003,.01,'#6a8a98',-2);pop()}
  for(let j=0;j<9;j++){const a=Math.sin(j*9.3)*43758.5;const u=a-Math.floor(a);box(m,-.22+u*.12-j*.03,.002,.05+j*.035-u*.05,.06+u*.08,.003,.05+u*.06,'#4a0608',-3)}
  push();tr(-.14,0,0);ry(-.5);sneaker(m,-1);pop();push();tr(.14,0,.05);ry(-.62);sneaker(m,1);pop();
  const g=decalMesh(tex('samarros',()=>graffitiTex(['SAMARROS'],'#fff47a','#ff7a24','#d32323')),m2=>{tr(-3.38,2.2,-12);ry(PI/2);decal(m2,0,0,0,6,3,.3)});
  const g2=decalMesh(tex('who',()=>graffitiTex(['WHO IS','THIS?'],'#7ff7ff','#2b7dff','#c22a9a')),m2=>{tr(3.38,2.4,-20);ry(-PI/2);decal(m2,0,0,0,5,2.5,.3)});
  return {st:E3.bake(m),tx:[g,g2]}});
function drawNocta(t,o){const s=noctaSet();const k=ez(Math.min(1,o.u/3));
  const vp=E3.frame({eye:lerp([.5,.42,1.45],[.36,.34,1.1],k),target:[-.2,.45,-.6],fov:.8,amb:[.16,.14,.2],sunD:[.3,-.8,-.4],sunC:[.12,.12,.18],
    lights:[[[-2.8,3,-6],[1.6,.25,.4]],[[2.8,3,-11],[.3,1.4,1.6]],[[0,6,-10],[1,.85,.6]],[[.8,1.2,1.4],[.9,.9,1.1]],[[-1,.6,-1],[.55,.6,1]],[[0,6,-20],[.8,.7,.5]]],fog:[10,40,[.08,.06,.12]]});
  E3.drawMesh(s.st);E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);return vp}

function mk(name,build){return ()=>{if(!S[name]){NOPLATE=true;S[name]=build();NOPLATE=false}return S[name]}}
const tset=(m,t)=>{m.tex=t;return m};
function decalMesh(texture,place){const m=new Mesh();m.tex=texture;push();place(m);pop();return E3.bake(m)}

// ---------- LA CANXA
const canxa=mk('canxa',()=>{const m=new Mesh();
  groundTiles(m,-30,30,-40,20,2,[.17,.16,.18],(x,z)=>x>=-8&&x<8&&z>=-12&&z<12?[.42,.2,.17]:null);
  const ln=(x,z,w,d)=>box(m,x,.005,z,w,.01,d,'#d8d2c4');ln(0,-12,16,.08);ln(0,12,16,.08);ln(-8,0,.08,24);ln(8,0,.08,24);ln(0,0,16,.08);
  for(let a=0;a<16;a++){const t0=a/16*PI,t1=(a+1)/16*PI;const x0=Math.cos(t0)*5.5,z0=-12+Math.sin(t0)*5.5,x1=Math.cos(t1)*5.5,z1=-12+Math.sin(t1)*5.5;push();tr((x0+x1)/2,.006,(z0+z1)/2);ry(-Math.atan2(z1-z0,x1-x0));box(m,0,0,0,Math.hypot(x1-x0,z1-z0),.01,.08,'#d8d2c4');pop()}
  box(m,0,2,-14,32,4,.5,'#5a5c63');box(m,-12,2,-4,.5,4,20,'#4e5057');box(m,12,2,-4,.5,4,20,'#4e5057');
  for(let x=-15;x<=15;x+=2.5)box(m,x,4.6,-14,.06,1.2,.06,'#333');box(m,0,5.2,-14,32,.05,.05,'#333');
  box(m,0,1.6,-12.6,.18,3.2,.18,'#444');box(m,0,3.25,-12.1,1.8,1.05,.06,'#e8e8e8');box(m,0,3.1,-12.06,.6,.45,.02,'#c22',.2);
  for(let a=0;a<12;a++){const an=a/12*PI*2;box(m,Math.cos(an)*.23,3.0,-11.75+Math.sin(an)*.23,.07,.03,.07,'#e0621c')}
  for(const x of [-10,10]){box(m,x,4,-9,.2,8,.2,'#2a2a2a');box(m,x+(x<0?.5:-.5),8,-9,1.2,.35,.6,'#3a3a3a');box(m,x+(x<0?.5:-.5),7.8,-8.75,1.0,.12,.1,'#fff6d8',3)}
  for(const z of [-6,2]){box(m,-10.8,.45,z,.5,.08,2.2,'#6a4a2a');box(m,-10.8,.22,z-.9,.4,.44,.08,'#222');box(m,-10.8,.22,z+.9,.4,.44,.08,'#222')}
  cyl(m,10.8,.45,4,.3,.9,10,'#2f4a2f');
  neon(m,-11.7,3.6,-9,.08,.08,5,'#ff3ad0');neon(m,-11.7,3.6,-2,.08,.08,5,'#3ae0ff');neon(m,-3,3.75,-13.7,7,.08,.08,'#3ae0ff');neon(m,7,3.75,-13.7,7,.08,.08,'#ff3ad0');
  speaker(m,-3.6,-3.4,.3);speaker(m,3.6,-3.4,-.3);barrel(m,-9.5,-11.5,true);barrel(m,9.6,-11.2,true);barrel(m,-10.6,4,false);
  const bld=[];for(let i=0;i<9;i++){const x=-28+i*7,h=10+((i*37)%5)*4,z=-24-((i*13)%3)*4;box(m,x,h/2,z,6,h,6,'#191621');bld.push([x,h,z])}
  for(const [x,z,h] of [[-24,-2,14],[-24,8,9],[24,-4,16],[24,8,10]]){box(m,x,h/2,z,6,h,8,'#191621');bld.push([x,h,z,true])}
  push();tr(-6.2,0,-10.2);ry(.2);moto(m,'#c22a2a');pop();push();tr(6.4,0,-10);ry(PI-.2);moto(m,'#2a5caa');pop();
  push();tr(-4,0,-10.4);ry(.1);quad4(m,'#e0a020');pop();push();tr(4.2,0,-10.6);ry(PI-.1);quad4(m,'#2b8a3e');pop();
  push();tr(-15.5,0,-6);ry(PI/2);carSUV(m,'#c9a032');pop();push();tr(15.5,0,-3);ry(-PI/2);carSedan(m,'#1b1c1f');pop();push();tr(15.5,0,4);ry(-PI/2);carCoupe(m,'#4b5f78');pop();
  const g1=decalMesh(tex('who',()=>graffitiTex(['WHO IS','THIS?'],'#7ff7ff','#2b7dff','#c22a9a')),m2=>{tr(-11.74,2.2,-6);ry(PI/2);decal(m2,0,0,0,7.5,3.75,.35)});
  const g2=decalMesh(tex('samarros',()=>graffitiTex(['SAMARROS'],'#fff47a','#ff7a24','#d32323')),m2=>{tr(6.2,2.3,-13.74);decal(m2,0,0,0,8.6,4.3,.35)});
  const g3=decalMesh(tex('alm',()=>graffitiTex(['ALM','ZK46'],'#7aff7a','#2b8a3e','#222')),m2=>{tr(-8.5,1.6,-13.74);decal(m2,0,0,0,3.6,1.8,.2)});
  const wins=[0,1,2].map(k=>{const w=new Mesh();w.tex=tex('win'+k,()=>windowsTex(k));return w});
  bld.forEach(([x,h,z,side],i)=>{const w=wins[i%3];push();if(side){tr(x+(x<0?3.01:-3.01),h/2,z);ry(x<0?PI/2:-PI/2);decal(w,0,0,0,7.6,h*.95,1)}else{tr(x,h/2,z+3.01);decal(w,0,0,0,5.6,h*.95,1)}pop()});
  return {st:E3.bake(m),tx:[g1,g2,g3,...wins.map(E3.bake)]}});
const CANXA_LIGHTS=(t)=>{const f=.9+.1*Math.sin(t*23),fb=.8+.2*Math.sin(t*17);return [[[-9.5,7.6,-8.4],[1.5*f,.45*f,1.4*f]],[[9.5,7.6,-8.4],[.4,1.2,1.6]],[[-11,3.4,-6],[1.3,.3,1.2]],[[2,3.5,-12.8],[.35,1.1,1.4]],[[-9.5,1.4,-11],[1.4*fb,.6*fb,.15]],[[0,2.2,3],[.45,.35,.6]]]};
const CREWPOS=[[-1.6,-1.2],[-.85,-.6],[.85,-.6],[1.6,-1.2]];
function lerp(a,b,u){return a.map((v,i)=>v+(b[i]-v)*u)}
function ez(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
function crewDraw(dyn,t,shoot,face){CREW.forEach((L,i)=>{const talkIdx=Math.floor(t*1.2)%4;
  person(dyn,L,{x:CREWPOS[i][0],z:CREWPOS[i][1],rot:shoot?-PI/2+i*.06:(face!=null?face:(i<2?.25:-.25)),armR:shoot?'gun':(i%2?'cup':'smoke'),armL:(!shoot&&i===talkIdx)?'talk':'down',
    mouth:(!shoot&&i===talkIdx)?Math.abs(Math.sin(t*10)):0,turn:shoot?0:(i<2?.35:-.35),dance:true},t+i*.3)})}
function drawCanxa(t,o){o=o||{};const s=canxa();
  const vp=E3.frame({eye:o.eye,target:o.target,fov:o.fov||.9,amb:[.17,.12,.26],sunD:[.3,-.8,-.4],sunC:[.16,.18,.32],lights:CANXA_LIGHTS(t),fog:[16,65,[.13,.07,.2]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  if(!o.noCrew)crewDraw(dyn,t,o.shoot);
  if(!o.noMe)person(dyn,ME,{x:0,z:0,armR:o.meR||'smoke',armL:o.meL||'cup',mouth:o.sing?Math.abs(Math.sin(t*9.7)):0,eyes:G.chorus?'red':'dark',dance:true},t);
  if(o.yonkis!=null){const k=o.yonkis;for(let j=0;j<3;j++)person(dyn,YONKI(j),{x:-9.3+j*.5,z:-12+k*12-j*1.3,rot:0,run:true},t*1.3+j)}
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);return vp}

// ---------- TOKIO (carrera)
const tokyo=mk('tokyo',()=>{const on=new Mesh(),off=new Mesh(),m=new Mesh(),win=new Mesh();win.tex=tex('winT',()=>windowsTex(7,'#ff9ae8'));
  const words=['東京','夜','速','電気','本物','走','日本','金','煙','ラーメン'];const cols=['#ff4fe0','#ffe94a','#4affff','#ff8a3a','#7bff7b','#ff4a6a'];
  const SL=[];const L=120;
  for(let rep=0;rep<3;rep++)for(let i=0;i<10;i++)for(const s of [-1,1]){const z=-rep*L-i*12-((s>0)?6:0),h=14+((i*7+(s>0?2:0))%4)*5,x=s*14;
    box(m,x,h/2,z,10,h,10,'#120c18');push();tr(x-s*5.01,h/2,z);ry(-s*PI/2);decal(win,0,0,0,9.6,h*.95,1);pop();
    const w=words[(i+(s>0?5:0))%words.length],col=cols[(i+(s>0?2:0))%cols.length];const key='sg'+w+col;
    SL.push({x:x-s*5.3,z,y:5+(i%3),w,col,s,key})}
  box(m,0,-.01,-L,30,.02,L*3.4,'#0d0a12');for(let z=0;z>-3*L;z-=8)box(m,0,.012,z,.18,.01,3.5,'#e8e2c0',.4);box(m,-6.5,.08,-L,3,.16,L*2.4,'#2a2430');box(m,6.5,.08,-L,3,.16,L*2.4,'#2a2430');
  const signs=SL.map(q=>({on:decalMesh(tex(q.key,()=>signTex(q.w,q.col,'#0a0610',null,true)),mm=>{tr(q.x,q.y,q.z);ry(-q.s*PI/2);decal(mm,0,0,0,2,6,1.3)}),
    off:decalMesh(tex(q.key,()=>signTex(q.w,q.col,'#0a0610',null,true)),mm=>{tr(q.x,q.y,q.z);ry(-q.s*PI/2);decal(mm,0,0,0,2,6,.02)})}));
  return {st:E3.bake(m),win:E3.bake(win),signs,L}});
function drawTokyo(t,o){const s=tokyo();const nitro=o.nitro,on=o.on!==false,speed=nitro?60:38;
  const zoff=(t*speed)%s.L;
  const sway=Math.sin(t*.8)*1.4,cx=sway;
  const eye=[cx*.6+(nitro?Math.sin(t*40)*.05:0),2.9,8.6],target=[cx*.3,1.3,-14];
  // movemos el mundo hacia la cámara: dibujamos con la cámara desplazada en -z
  const camZ=-zoff;const e=[eye[0],eye[1],eye[2]+camZ],tg=[target[0],target[1],target[2]+camZ];
  const vp=E3.frame({eye:e,target:tg,fov:nitro?1.15:1.0,amb:[.14,.1,.2],sunD:[0,-1,0],sunC:[.05,.05,.08],
    lights:[[[-8,5,camZ-10],on?[1.2,.3,1]:[.1,.1,.1]],[[8,5,camZ-20],on?[.3,1,1.2]:[.1,.1,.1]],[[cx,1,camZ+1],[.6,.2,.6]],[[0,6,camZ-40],on?[1,.8,.3]:[.1,.1,.1]],[[cx,.5,camZ-1.5],nitro?[.3,.6,1.5]:[.8,.2,.8]],[[0,3,camZ+4],[.3,.3,.4]]],
    fog:[25,110,[.12,.05,.16]]});
  E3.drawMesh(s.st);
  const dyn=new Mesh();
  // líneas de carril
  push();tr(cx,0,camZ);tuned(dyn,'#7a1aa8',nitro?'#4aa0ff':'#ff3ad0',{spin:t*30});pop();
  const riv=[[-3+Math.sin(t*.9)*1.2,-14,'#e8e8e8','#3affd0'],[3+Math.sin(t*1.1+1)*1,-24,'#ffd21e','#ff8a1e'],[Math.sin(t*.7+2),-36,'#2a7aff','#4affff']];
  for(const [x,z,c,g] of riv){push();tr(x,0,camZ+z+(nitro?-(t%3)*-6:0));tuned(dyn,c,g,{spin:t*30});pop()}
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);E3.drawMesh(s.win);s.signs.forEach(q=>E3.drawMesh(on?q.on:q.off));E3.depthWrite(true);
  return {vp,car:[cx,.4,camZ+2.2]}}

// ---------- PEKÍN interior (reunión / tiroteo) y exterior (huida)
const pekinIn=mk('pekinIn',()=>{const m=new Mesh();
  groundTiles(m,-8,8,-6,6,1,[.25,.12,.08]);
  box(m,0,3,-6,16,6,.3,'#6a0c0c');box(m,-8,3,0,.3,6,12,'#5a0a0a');box(m,8,3,0,.3,6,12,'#5a0a0a');box(m,0,6,0,16,.2,12,'#2a0606');
  for(let x=-7;x<=7;x+=3.5){box(m,x,3,-5.8,.4,6,.3,'#2a0404');box(m,x,1.2,-5.84,1.6,1.6,.02,'#c9952a',.2)}
  cyl(m,0,.75,0,1.5,.12,16,'#7a2a12');cyl(m,0,.38,0,.25,.75,8,'#4a1a0a');cyl(m,0,.82,0,1.2,.02,16,'#f2ece0');
  box(m,-.3,.9,.2,.2,.15,.2,'#e8e8e8');box(m,.4,.88,-.2,.35,.12,.25,'#3e9a3a',.2);
  for(const [x,z] of [[-5,-3],[-1.5,-4],[2,-3],[5,-4],[-3,2],[3,2.5]])lantern(m,x,4.6,z);
  const d=decalMesh(tex('dragon',()=>signTex('龍','#e8b22e','rgba(0,0,0,0)','"Noto Sans CJK SC","Noto Sans SC",serif',true)),mm=>{tr(0,3.6,-5.83);decal(mm,0,0,0,1.6,5,.5)});
  return {st:E3.bake(m),tx:[d]}});
function drawPekinIn(t,o){const s=pekinIn();const fire=o.fire,fc=fire?o.fc:0;
  const sh=o.shake?[(Math.random()-.5)*.08,(Math.random()-.5)*.08,0]:[0,0,0];
  const eye=fire?lerp([.4,2.4,11],[0,2.2,10],ez(o.u/4)):lerp([-.5,2.8,11.8],[.3,2.4,10.6],ez(o.u/4));
  const vp=E3.frame({eye:[eye[0]+sh[0],eye[1]+sh[1],eye[2]],target:[0,1.2,0],fov:.9,amb:[.25,.12,.1],sunD:[0,-1,0],sunC:[.1,.05,.05],
    lights:[[[-5,4.4,-3],[1.2,.35,.2]],[[2,4.4,-3],[1.2,.35,.2]],[[-3,4.4,2],[.9,.3,.2]],[[3,4.4,2.5],[.9,.3,.2]],[[0,2,4],[.4,.3,.3]],[[-2.5,1.4,0],fire&&(t*12)%1<.5?[2,1.6,.8]:[0,0,0]]],fog:[12,40,[.12,.03,.03]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  const crewX=[[-2.5,-1.0],[-2.7,.9],[-2.0,-1.8],[-2.1,1.7]];
  CREW.forEach((L,i)=>person(dyn,L,{x:crewX[i][0],z:crewX[i][1],rot:PI/2,armR:fire?'rifle':(i%2?'cup':'smoke'),armL:'down',turn:fire?0:-.2},t+i*.3));
  person(dyn,ME,{x:-1.7,z:0,rot:PI/2,armR:fire?'rifle':'smoke',armL:'down',eyes:fire?'red':'dark',mouth:0},t);
  const maf=[[1.7,0,0],[2.3,-1.2,.15],[2.3,1.2,.3],[2.9,-.4,.45],[2.9,.8,.6]];
  maf.forEach(([x,z,dl],j)=>{const fl=fire?Math.max(0,fc-.3-dl):0;person(dyn,MAFIA(j),{x,z,rot:-PI/2,fall:fl,armR:j===0&&!fire?'smoke':'down',armL:'down'},t+j)});
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);
  return {vp,crew:[...crewX.map(([x,z])=>[x+.8,1.32,z-.25]),[-1.7,1.32,-.25]]}}
const pekinOut=mk('pekinOut',()=>{const m=new Mesh();groundTiles(m,-40,40,-50,12,2,[.2,.14,.14]);
  box(m,0,.01,-2,80,.02,8,'#1e1418');
  for(let i=0;i<8;i++){const x=-35+i*10;box(m,x,3,-9,8,6,4,'#3a1818');box(m,x,6.3,-9,9,.6,5,'#1a0c0c');box(m,x,1.5,-6.95,5,2,.05,'#ffb070',.6)}
  push();tr(4,0,-28);pagoda(m,'#1a0c1c');pop();
  for(let i=0;i<14;i++)lantern(m,-30+i*5,5.2,-6);
  return {st:E3.bake(m)}});
function drawPekinOut(t,o){const s=pekinOut();const k=o.k;const carX=-14+k*30;
  const vp=E3.frame({eye:[carX*.4+1,2.6,12.5],target:[carX*.55+2,2.8,-12],fov:.95,amb:[.22,.14,.16],sunD:[.4,-.6,-.6],sunC:[.4,.22,.2],
    lights:[[[-20,5,-5],[1,.3,.2]],[[-5,5,-5],[1,.3,.2]],[[10,5,-5],[1,.3,.2]],[[25,5,-5],[1,.3,.2]],[[carX+3,1,-1],[.8,.7,.5]],[[0,3,8],[.3,.25,.25]]],fog:[20,80,[.35,.14,.16]]});
  E3.drawMesh(s.st);const dyn=new Mesh();push();tr(carX,0,-1.5);carSUV(dyn,'#c9a032',{open:true,spin:-t*20});
  push();tr(.4,.55,-.45);ry(PI/2);person(dyn,ME,{sit:true,armR:'smoke',eyes:'red'},t);pop();
  push();tr(-.9,.55,-.45);ry(PI/2);person(dyn,CREW[0],{sit:true,armR:'rifle'},t);pop();
  push();tr(-.9,.55,.45);ry(PI/2);person(dyn,CREW[2],{sit:true,armR:'down'},t);pop();pop();
  E3.drawMesh(dyn);flushPlates();return {vp,dust:[carX-2.4,.3,-1.5]}}

// ---------- CALLES (garajes y tiendas)
const street=mk('street',()=>{const m=new Mesh();groundTiles(m,-10,80,-14,12,2,[.15,.14,.16]);
  box(m,35,.08,-6,90,.16,4,'#3a383d');box(m,35,.08,6,90,.16,4,'#3a383d');
  const houseCols=['#7b5b4a','#5e6b73','#8a6a3a','#6b4b5b'];
  for(let i=0;i<3;i++){const x=i*10+2;box(m,x,2,-11,9,4,6,houseCols[i]);
    hexa(m,[[x-4.8,4,-14.2],[x+4.8,4,-14.2],[x+4.8,4,-7.8],[x-4.8,4,-7.8],[x-4.8,5.8,-11],[x+4.8,5.8,-11],[x+4.8,5.8,-11],[x-4.8,5.8,-11]],'#3b2a2a');
    box(m,x-2,1.3,-7.98,3,2.6,.05,i===1?'#2a2a2a':'#4a4a4a');if(i===1){box(m,x-2,2.2,-7.96,3,.8,.05,'#4a4a4a');box(m,x-2,.8,-9,2.8,1.6,.1,'#ffcf7a',.8)}
    box(m,x+2.5,2.4,-7.97,1.2,1,.04,'#ffd98a',1.2);box(m,x+2.5,1.9,-7.4,2.4,.08,1.2,'#4a3a30');box(m,x+1.4,.95,-6.9,.1,1.9,.1,'#4a3a30');box(m,x+3.6,.95,-6.9,.1,1.9,.1,'#4a3a30');
    cyl(m,x+4,.45,-7.2,.28,.9,8,'#2b4a2b');}
  if(true){push();tr(10,0,-10.5);ry(PI/2);carCoupe(m,'#3a4a66');pop()}
  // tiendas
  const shop=(x,w,col)=>{box(m,x,3,-11,w,6,6,col);box(m,x,1.4,-7.98,w-1.2,2,.04,'#111');box(m,x,1.4,-7.97,w-1.4,1.8,.02,'#2a2a30',.2)};
  shop(36,9,'#1f3a24');shop(46,9,'#3a3a3e');shop(56,10,'#b8261e');
  for(let k=0;k<9;k++)box(m,42.2+k*.95,1.4,-7.9,.08,2,.08,'#999');
  for(let k=0;k<4;k++){box(m,33+k*1.8,.25,-7.6,.5,.5,.5,'#7a4a2a');box(m,33+k*1.8,.8,-7.6,.35,.7,.35,'#3c9a3c',.15)}
  box(m,56,4.6,-7.9,10,.8,.2,'#f2b51e');
  for(const x of [0,20,40,60]){box(m,x,4,-4.2,.18,8,.18,'#2a2018');box(m,x,7.8,-3.6,.4,.2,1.2,'#333');box(m,x,7.65,-3.1,.35,.1,.4,'#fff0c8',2.5)}
  box(m,30.5,.4,-4.6,.3,.6,.3,'#c22');
  neon(m,36,2.55,-7.9,6,.07,.07,'#5bff6a');neon(m,46,2.55,-7.9,6,.07,.07,'#ff3a50');neon(m,56,2.55,-7.75,7,.07,.07,'#ffc83a');
  for(let i=0;i<3;i++)neon(m,i*10+2,2.9,-7.95,3,.06,.06,i%2?'#3ae0ff':'#ff3ad0');
  barrel(m,8,-6.6,true);barrel(m,27,-6.4,false);speaker(m,31.5,-6.6,.2);
  const tx=[
    decalMesh(tex('gs',()=>signTex('GROW SHOP','#7bff8a','#0a1a0c')),mm=>{tr(36,4.6,-7.97);decal(mm,0,0,0,7,1.75,1.4)}),
    decalMesh(tex('arm',()=>signTex('ARMERÍA','#ff5050','#140808')),mm=>{tr(46,4.6,-7.97);decal(mm,0,0,0,7,1.75,1.4)}),
    decalMesh(tex('bk',()=>signTex('BURGER KIN','#6a2a12','#f2b51e')),mm=>{tr(56,4.6,-7.78);decal(mm,0,0,0,8,2,1)}),
    decalMesh(tex('tg1',()=>graffitiTex(['WHO?'],'#ff7ae0','#c22a9a','#222')),mm=>{tr(0,1.3,-7.95);decal(mm,0,0,0,2.8,1.4,.25)}),
    decalMesh(tex('tg2',()=>graffitiTex(['LA CANXA'],'#7aff7a','#2b8a3e','#222')),mm=>{tr(20,1.3,-7.95);decal(mm,0,0,0,2.8,1.4,.25)}),
    decalMesh(tex('who',()=>graffitiTex(['WHO IS','THIS?'],'#7ff7ff','#2b7dff','#c22a9a')),mm=>{tr(27,2.2,-7.95);decal(mm,0,0,0,3,1.5,.3)})];
  const win=new Mesh();win.tex=tex('win1',()=>windowsTex(1));for(let i=0;i<10;i++){push();tr(-5+i*9,9,-20);decal(win,0,0,0,8,16,1);pop()}
  return {st:E3.bake(m),tx:[...tx,E3.bake(win)]}});
function drawStreet(t,o){const s=street();const camX=o.camX;
  const vp=E3.frame({eye:[camX,2.4,12],target:[camX,1.6,-6],fov:.95,amb:[.17,.15,.24],sunD:[.2,-.8,-.5],sunC:[.12,.12,.2],
    lights:[[[2,3,-6],[1.2,.35,1.1]],[[12,3,-6],[.35,1,1.3]],[[22,3,-6],[1.2,.35,1.1]],[[36,3,-6],[.3,1.3,.4]],[[46,3,-6],[1.3,.25,.3]],[[56,3,-6],[1.3,1,.35]]],fog:[20,65,[.12,.07,.2]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  // yonkis por la acera
  const yk=[[camX-6,-6.2],[camX+5,-6.4],[camX-12+((t*1.2)%24),-5.6]];yk.forEach(([x,z],j)=>person(dyn,YONKI(j+3),{x,z,rot:j===2?PI/2:.2,walk:j===2,lean:.12,armR:'down',armL:'down'},t+j));
  // coches pasando
  if(o.car){const {kind,x,dir}=o.car;push();tr(x,0,dir>0?2:-1.5);ry(dir>0?0:PI);
    const f={suv:carSUV,berlina:carSedan,coupe:carCoupe,toyoff:carToyOff}[kind];f(dyn,'',{open:o.open,spin:-t*25*dir});
    if(o.open){const sy=kind==='suv'?.55:kind==='toyoff'?.4:.38;push();tr(.4,sy,.45);ry(PI/2);person(dyn,ME,{sit:true,armR:'smoke',eyes:G.chorus?'red':'dark'},t);pop();
      push();tr(-.9,sy,.45);ry(PI/2);person(dyn,CREW[1],{sit:true,armR:'gun'},t);pop();push();tr(.4,sy,-.45);ry(PI/2);person(dyn,CREW[0],{sit:true},t);pop()}
    pop()}
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);return vp}

// ---------- PENTHOUSE
const pent=mk('pent',()=>{const m=new Mesh();groundTiles(m,-7,7,-5,6,1,[.32,.16,.08]);
  for(let x=-6;x<=6;x+=3)box(m,x,3,-5,.25,6,.25,'#120804');box(m,0,.3,-5,14,.6,.25,'#120804');box(m,0,5.9,-5,14,.25,.25,'#120804');box(m,0,3,-5,14,.12,.12,'#120804');
  box(m,-7,3,0,.2,6,10,'#3a1e12');box(m,7,3,0,.2,6,10,'#3a1e12');box(m,0,6,0,14,.2,10,'#1a0e08');
  box(m,0,.45,-1,4.2,.5,1.1,'#1b1b1f');box(m,0,1.0,-1.5,4.2,.9,.25,'#232329');box(m,-2.2,.75,-1,.3,.9,1.1,'#232329');box(m,2.2,.75,-1,.3,.9,1.1,'#232329');
  box(m,0,.42,1.2,2,.06,.9,'#d9d4cc');box(m,-.8,.2,1.2,.08,.4,.7,'#222');box(m,.8,.2,1.2,.08,.4,.7,'#222');
  box(m,.1,.48,1.2,.6,.04,.3,'#4a2410');for(let k=0;k<4;k++)box(m,-.15+k*.17,.505,1.2,.01,.01,.3,'#2e1406');
  cyl(m,-.6,.5,1.25,.07,.12,8,'#f2ece0');cyl(m,-.6,.56,1.25,.06,.01,8,'#6a3418');
  box(m,4.5,2,-2,.06,4,.06,'#222');cyl(m,4.5,4.1,-2,.4,.4,8,'#f2b860',1.6);
  for(let i=0;i<12;i++){const x=-24+i*4.5,h=12+((i*31)%5)*5,z=-30-((i*7)%3)*6;box(m,x,h/2-8,z,4,h,4,'#1c1022')}
  const win=new Mesh();win.tex=tex('win2',()=>windowsTex(2));for(let i=0;i<12;i++){const x=-24+i*4.5,h=12+((i*31)%5)*5,z=-30-((i*7)%3)*6;push();tr(x,h/2-8,z+2.01);decal(win,0,0,0,3.8,h*.95,1);pop()}
  return {st:E3.bake(m),tx:[E3.bake(win)]}});
function drawPent(t,o){const s=pent();const m=o.mode;
  const eye=lerp([1.1,1.6,3.3],[.55,1.45,2.4],ez(o.u/4));
  const vp=E3.frame({eye,target:[0,1.0,-1],fov:.85,amb:[.22,.14,.12],sunD:[0,-1,0],sunC:[.1,.08,.1],
    lights:[[[4.5,3.9,-2],[1.8,1.0,.4]],[[0,3,3],[.6,.4,.3]],[[-3,2,-4],[.4,.3,.6]],[[.4,1.4,-.7],m===2&&(t*93/60*2)%1<.3?[2.5,2,1]:[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],fog:[30,90,[.1,.06,.12]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  person(dyn,ME,{x:0,y:.12,z:-1.05,sit:true,armR:m===0?'smoke':m===2?'gun':'down',armL:m===0?'cup':m===1?'phone':'down',turn:m===2?-.5:0,eyes:G.chorus?'red':'dark'},t);
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);return vp}

// ---------- BOSQUE Y CASTILLO
const forest=mk('forest',()=>{const m=new Mesh();groundTiles(m,-40,40,-60,15,2.5,[.06,.07,.09]);
  for(let i=0;i<46;i++){const x=(Math.sin(i*12.9)*.5)*70,z=-5-((Math.sin(i*78.2)*.5+.5))*50;if(Math.abs(x)<3&&z>-12)continue;push();tr(x,0,z);ry(i);tree(m,1+((i*7)%5)*.15);pop()}
  push();tr(0,0,-48);box(m,0,5,0,18,10,6,'#0b0f18');for(const x of [-9,0,9]){box(m,x,8,0,3.5,16,3.5,'#0b0f18');for(let k=0;k<4;k++)box(m,x-1.3+k*.85,16.4,1.4,.5,.8,.5,'#0b0f18')}
  for(const [x,y] of [[-5,6],[4,7],[0,11],[-9,12]])box(m,x,y,3.01,.8,1.2,.05,'#ffb84a',1.5);pop();
  return {st:E3.bake(m)}});
function drawForest(t,o){const s=forest();
  const vp=E3.frame({eye:o.eye,target:o.target,fov:o.fov||.95,amb:[.14,.16,.27],sunD:[-.3,-.7,-.6],sunC:[.5,.6,.85],
    lights:[[[0,6,-44],[1,.6,.2]],[[0,4,6],[.2,.25,.4]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],fog:[10,60,[.08,.1,.17]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  if(o.chase){const run=o.chase;for(let j=0;j<2;j++)person(dyn,YONKI(j),{x:run-1.2*j,z:-6-j*.8,rot:PI/2,run:true},t*1.2+j);
    push();tr(run-5,0,-6.4);ry(PI/2);killerHood(dyn,t);pop();push();tr(run-7.5,0,-5.4);ry(PI/2);killerMask(dyn,t);pop()}
  if(o.slash){const a=o.slash;person(dyn,ME,{x:0,z:0,eyes:'red',armR:'down',armL:'down',mouth:o.scream||0},t);
    push();tr(-1.45+a*.35,0,-.9);ry(.35);killerHood(dyn,t);pop();push();tr(1.45-a*.35,0,-.9);ry(-.35);killerMask(dyn,t);pop()}
  E3.drawMesh(dyn);flushPlates();return vp}

// ---------- BARBERÍA EN EL CASTILLO
const barber=mk('barber',()=>{const m=new Mesh();groundTiles(m,-6,6,-5,5,1,[.18,.17,.16]);
  const br=new Mesh();br.tex=tex('brick',brickTex);
  for(const [x,z,ry_] of [[0,-4.9,0],[-5.9,0,PI/2],[5.9,0,-PI/2]]){push();tr(x,3,z);ry(ry_);decal(br,0,0,0,12,6,.15);pop()}
  box(m,0,6,0,12,.2,10,'#1a1816');
  for(const x of [-3.5,3.5]){box(m,x,3.5,-4.85,1.4,2.2,.05,'#0c1424');box(m,x,3.5,-4.84,.08,2.2,.02,'#222')}
  box(m,0,2.2,-4.85,2,1.8,.06,'#c9952a');box(m,0,2.2,-4.82,1.8,1.6,.02,'#8a98a6',.3);
  box(m,0,.55,-1.6,.9,.12,.8,'#7a1a1a');box(m,0,1.0,-2,.9,.9,.15,'#7a1a1a');box(m,0,.25,-1.6,.12,.5,.12,'#999');cyl(m,0,.03,-1.6,.4,.06,10,'#777');
  for(const x of [-5.6,5.6]){box(m,x,2.6,-2,.15,.5,.15,'#3a2a1a');box(m,x,2.95,-2,.18,.25,.18,'#ff8a1e',2.5)}
  const pole=new Mesh();pole.tex=tex('pole',poleTex);
  return {st:E3.bake(m),br:E3.bake(br),pole}});
function drawBarber(t,o){const s=barber();const fl=1+.2*Math.sin(t*23);
  const vp=E3.frame({eye:lerp([2.2,1.9,3.4],[1.2,1.6,2.4],ez(o.u/5)),target:[0,1.1,-1.8],fov:.85,amb:[.16,.14,.14],sunD:[0,-1,0],sunC:[.05,.05,.08],
    lights:[[[-5.4,3,-2],[1.4*fl,.7*fl,.2]],[[5.4,3,-2],[1.4,.7,.2]],[[0,3,2],[.3,.3,.35]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],fog:[10,30,[.06,.05,.06]]});
  E3.drawMesh(s.st);E3.drawMesh(s.br);
  const pm=new Mesh();pm.tex=s.pole.tex;push();tr(2.6,1.5,-4.4);ry(t*3);for(let k=0;k<8;k++){const a0=k/8*PI*2,a1=(k+1)/8*PI*2;const r=.16;
    pm.quad(P(Math.cos(a0)*r,-.8,Math.sin(a0)*r),P(Math.cos(a1)*r,-.8,Math.sin(a1)*r),P(Math.cos(a1)*r,.8,Math.sin(a1)*r),P(Math.cos(a0)*r,.8,Math.sin(a0)*r),[1,1,1],.6,[[k/8,1],[(k+1)/8,1],[(k+1)/8,0],[k/8,0]])}pop();
  E3.drawMesh(pm);
  const dyn=new Mesh();person(dyn,ME,{x:0,y:.32,z:-1.75,sit:true,armR:'down',armL:'down'},t);
  hexa(dyn,[[-.42,.55,-1.5],[.42,.55,-1.5],[.42,.55,-1.4],[-.42,.55,-1.4],[-.17,1.38,-1.62],[.17,1.38,-1.62],[.17,1.38,-1.58],[-.17,1.38,-1.58]],'#f2f2f2');
  hexa(dyn,[[-.42,.55,-2.0],[.42,.55,-2.0],[.42,.55,-1.4],[-.42,.55,-1.4],[-.2,1.38,-1.95],[.2,1.38,-1.95],[.2,1.38,-1.58],[-.2,1.38,-1.58]],'#f2f2f2');
  person(dyn,CREW[1],{x:.75,z:-1.9,rot:-PI/2+.3,armR:'talk',armL:'down',mouth:Math.floor(t*1.5)%2?Math.abs(Math.sin(t*10)):0},t+.4);
  E3.drawMesh(dyn);flushPlates();return vp}

// ---------- AUTOPISTA CON LOS TRES COCHES
const highway=mk('highway',()=>{const m=new Mesh();box(m,0,0,-60,24,.02,200,'#16141a');box(m,-12.5,.3,-60,1,.6,200,'#555');box(m,12.5,.3,-60,1,.6,200,'#555');
  for(let i=0;i<14;i++){const x=(i%2?1:-1)*(26+((i*13)%3)*6),z=-i*14,h=14+((i*7)%4)*6;box(m,x,h/2,z,10,h,10,'#120f1a')}
  const win=new Mesh();win.tex=tex('win0',()=>windowsTex(0));for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(26+((i*13)%3)*6),z=-i*14,h=14+((i*7)%4)*6;push();tr(x-s*5.01,h/2,z);ry(-s*PI/2);decal(win,0,0,0,9.6,h*.95,1);pop()}
  return {st:E3.bake(m),tx:[E3.bake(win)]}});
function drawHighway(t,o){const s=highway();const zoff=(t*30)%28;
  const vp=E3.frame({eye:[2.2,3.4,12.5],target:[0,.7,-4],fov:.95,amb:[.32,.3,.42],sunD:[.2,-.8,-.4],sunC:[.15,.15,.25],
    lights:[[[0,6,-zoff],[1.2,1,.7]],[[0,6,-zoff-28],[1.2,1,.7]],[[0,6,28-zoff],[1.2,1,.7]],[[1,3.5,6],[1.2,1.1,1.2]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],fog:[20,90,[.08,.07,.14]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  for(let k=0;k<12;k++){const z=6-((k*10+t*30)%120);box(dyn,-3.5,.012,z,.15,.01,3,'#e8e2c0',.3);box(dyn,3.5,.012,z,.15,.01,3,'#e8e2c0',.3)}
  for(let k=0;k<6;k++){const z=8-((k*28+t*30)%168);box(dyn,-11.5,4,z,.18,8,.18,'#2a2a2a');box(dyn,-10.8,7.9,z,1.4,.15,.3,'#fff0c8',2.5)}
  const cars=[[carSedan,'',-2.8,Math.sin(t)*.6-1],[carCoupe,'',0,Math.sin(t*1.3+1)*.8+1.5],[carSUV,'',2.8,Math.sin(t*.9+2)*.6-.5],[carToyOff,'',.2,9+Math.sin(t*2)*.4]];
  for(const [f,c,x,dz] of cars){push();tr(x,0,dz);ry(PI/2);f(dyn,c,{spin:-t*25});pop()}
  E3.drawMesh(dyn);flushPlates();E3.depthWrite(false);s.tx.forEach(E3.drawMesh);E3.depthWrite(true);return vp}

// ---------- BAJO EL AGUA (muelle)
const water=mk('water',()=>{const m=new Mesh();groundTiles(m,-14,14,-16,8,1.5,[.36,.33,.24]);
  for(let i=0;i<14;i++){const x=Math.sin(i*7.1)*9,z=-3-Math.abs(Math.sin(i*3.3))*10;box(m,x,.25,z,.6+(i%3)*.3,.5,.5+(i%2)*.4,'#3a3a34')}
  for(const x of [-4.5,-2.4,2.4,4.5])for(const z of [-6,-2.6]){cyl(m,x,4.5,z,.22,9,8,'#2a2018')}
  for(let x=-5;x<=5;x+=.55)box(m,x,7.1,-3.2,.5,.12,4.4,'#3a2a1c');
  for(let i=0;i<10;i++){push();tr(Math.sin(i*5.3)*10,0,-6-Math.abs(Math.cos(i*2.1))*8);for(let k=0;k<5;k++){push();rz(Math.sin(i+k)*.25);box(m,k*.12,.6+k*.25,0,.05,1.4,.05,'#2f5a3a');pop()}pop()}
  return {st:E3.bake(m)}});
function drawWater(t,o){const s=water();const u=o.u,dead=u>2.47;
  const sway=Math.sin(t*.7)*.3;
  const vp=E3.frame({eye:W3.lerp?[0,0,0]:[0,0,0],target:[0,0,0],fov:.9,amb:[0,0,0],sunD:[0,-1,0],sunC:[0,0,0],lights:[],fog:[1,2,[0,0,0]]});
  return vp}
function drawWater2(t,o){const s=water();const u=o.u,dead=u>2.47;
  const eye=lerp([2.4,1.0,6.4],[1.4,1.5,4.4],ez(u/3.5));
  const ty=5.6-4*ez((u-.3)/1.3);
  const vp=E3.frame({eye,target:[0,ty,-1.8],fov:.95,amb:[.1,.28,.36],sunD:[.1,-1,.1],sunC:[.35,.65,.75],
    lights:[[[0,6,0],[.3,.6,.7]],[[-2,3,2],[.15,.3,.4]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],fog:[3,20,[.03,.17,.24]]});
  E3.drawMesh(s.st);const dyn=new Mesh();
  const ys=[[-1.1,-1.4,0],[1.1,-1.8,1]];
  ys.forEach(([x,z,j])=>{box(dyn,x,.2,z,.6,.4,.5,'#7a7a74');
    for(const sd of [-1,1])box(dyn,x+sd*.1,.45,z+.04,.05,.5,.05,'#c9b98a');
    const fl=dead?0:1;
    person(dyn,YONKI(j),{x,y:.42+Math.sin(t*3+j)*.04*fl,z,rot:-.3+j*.6,armR:fl?'up':'down',armL:fl?'up':'down',lookUp:fl?.5:.15,closed:dead,lean:Math.sin(t*2.3+j)*.08*fl,mouth:fl?.6+.4*Math.sin(t*9+j):.2},t*1.4+j)});
  // en el muelle, arriba: SAMARROS y su gente
  person(dyn,ME,{x:-.6,y:7.16,z:-2.2,armR:'smoke',armL:'down',turn:0},t);
  person(dyn,CREW[0],{x:.4,y:7.16,z:-2.5,armR:'down',armL:'down'},t+.3);
  person(dyn,CREW[2],{x:1.3,y:7.16,z:-2.0,armR:'cup',armL:'down'},t+.6);
  E3.drawMesh(dyn);flushPlates();return {vp,heads:ys.map(([x,z])=>[x,2.05,z]),dead}}

return {drawWater:drawWater2,drawNocta,ME,CREW,drawCanxa,drawTokyo,drawPekinIn,drawPekinOut,drawStreet,drawPent,drawForest,drawBarber,drawHighway,lerp,ez,person,Mesh};
})();
