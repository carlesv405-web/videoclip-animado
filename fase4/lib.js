
const OUT='#0a0807',GOLD='#e5b53a';
const P=(pts,fill,stroke,lw)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||5;c.strokeStyle=stroke;c.stroke()}};
const E=(x,y,rx,ry,f)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=f;c.fill()};
const L=(pts,col,w)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
const grad=(y0,y1,stops)=>{const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g};
const R=s=>{let x=Math.sin(s)*10000;return x-Math.floor(x)};
const T=(s,x,y,font,fill,stroke,lw,align)=>{c.font=font;c.textAlign=align||'center';c.lineJoin='round';if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)};

function skyline(y,col,seed,hmin,hmax,lit,t){for(let x=-20,i=0;x<W;i++){const w=60+R(seed+i)*90,h=hmin+R(seed+i*3.1)*(hmax-hmin);c.fillStyle=col;c.fillRect(x,y-h,w,h);
  if(lit){c.fillStyle=lit;for(let yy=y-h+14;yy<y-10;yy+=22)for(let xx=x+8;xx<x+w-8;xx+=16)if(R(xx*.3+yy*.7+seed)<.33+.05*Math.sin(t*.5+xx))c.fillRect(xx,yy,7,10)}x+=w+R(i+seed)*10}}

// ---------- graffiti
function graffiti(word,x,y,size,top,bot,line,rot){
  c.save();c.translate(x,y);c.rotate(rot);c.font=`900 ${size}px Archivo`;c.textAlign='center';c.lineJoin='round';
  c.lineWidth=size*.34;c.strokeStyle='#111';c.strokeText(word,0,0);
  c.lineWidth=size*.2;c.strokeStyle=line;c.strokeText(word,0,0);
  const g=c.createLinearGradient(0,-size*.8,0,size*.1);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillText(word,0,0);
  c.globalAlpha=.8;c.fillStyle='#fff';c.fillRect(-c.measureText(word).width/2,-size*.62,c.measureText(word).width,size*.06);c.globalAlpha=1;
  c.restore();
}
function tag(s,x,y,size,col,rot){c.save();c.translate(x,y);c.rotate(rot);T(s,0,0,`italic 900 ${size}px Archivo`,col,'#eee',4);c.restore()}

// ---------- coches (vista lateral, sin logos)
function wheel(x,y,r,t,spokes,rim){E(x,y,r,r,'#111');E(x,y,r*.66,r*.66,rim);c.save();c.translate(x,y);c.rotate(-t*14);
  for(let k=0;k<spokes;k++){c.rotate(Math.PI*2/spokes);P([[-r*.07,0],[r*.07,0],[r*.04,-r*.6],[-r*.04,-r*.6]],'#2a2a2a')}c.restore();E(x,y,r*.14,r*.14,'#555')}
function car(kind,x,y,s,t,col,occ){
  c.save();c.translate(x,y);c.scale(s,s);
  const b=Math.sin(t*18)*1.5;c.translate(0,b);
  E(0,62,430,22,'rgba(0,0,0,.45)');
  const glass=occ?'#0d0d0f':'#2b3a48';
  if(col==='gold'){const g=c.createLinearGradient(0,-240,0,40);g.addColorStop(0,'#fbe8a6');g.addColorStop(.4,'#d4a73a');g.addColorStop(.7,'#9a7316');g.addColorStop(1,'#5e450b');col=g}
  if(kind==='berlina'){ // berlina 4 puertas deportiva (estilo serie 5 de los 2000)
    P([[-420,30],[-412,-30],[-340,-52],[-210,-62],[-130,-128],[110,-132],[210,-70],[360,-58],[418,-28],[425,30]],col,OUT,6);
    P([[-120,-118],[-20,-120],[-20,-70],[-190,-66]],glass);P([[0,-120],[100,-122],[180,-72],[0,-70]],glass);
    L([[-410,-10],[420,-6]],'rgba(255,255,255,.18)',5);
    P([[395,-46],[420,-30],[418,-18],[378,-30]],'#ffe9b0');P([[-414,-36],[-396,-44],[-394,-24],[-414,-20]],'#c3141a');
    L([[-20,-70],[-20,25]],OUT,3);L([[180,-66],[180,25]],OUT,3);L([[-200,-62],[-200,25]],OUT,3);
    wheel(-270,30,62,t,10,'#b8bcc0');wheel(270,30,62,t,10,'#b8bcc0');
  }else if(kind==='coupe'){ // coupé 2 puertas (estilo serie 3 coupé)
    P([[-400,30],[-392,-28],[-310,-50],[-200,-58],[-110,-122],[90,-124],[190,-62],[340,-52],[398,-24],[404,30]],col,OUT,6);
    P([[-100,-112],[70,-114],[150,-66],[-170,-62]],glass);L([[30,-112],[40,-64]],col,8);
    L([[-390,-8],[400,-4]],'rgba(255,255,255,.2)',5);
    P([[372,-42],[398,-26],[396,-14],[356,-26]],'#ffe9b0');P([[-394,-34],[-376,-42],[-374,-22],[-394,-18]],'#c3141a');
    L([[150,-62],[150,25]],OUT,3);
    wheel(-255,30,60,t,5,'#3a3a3a');wheel(255,30,60,t,5,'#3a3a3a');
  }else{ // SUV grande de los 2000, dorado metalizado
    P([[-402,-10],[-400,-112],[-378,-150],[-305,-168],[-215,-252],[110,-254],[220,-212],[300,-162],[392,-142],[416,-96],[418,-10]],col,OUT,6);
    P([[-205,-238],[-40,-240],[-40,-170],[-282,-166]],glass);P([[-20,-240],[105,-240],[150,-212],[150,-170],[-20,-170]],glass);P([[168,-212],[212,-206],[270,-170],[168,-170]],glass);
    for(const x of [-260,260]){c.beginPath();c.arc(x,0,104,Math.PI,0);c.fillStyle='#1d1d1d';c.fill()}
    L([[-398,-80],[414,-76]],'rgba(255,255,255,.45)',6);L([[-210,-260],[110,-262]],'#222',8);
    P([[372,-136],[412,-110],[412,-94],[360,-110]],'#ffe9b0');P([[-400,-132],[-380,-140],[-378,-104],[-400,-100]],'#c3141a');
    L([[-30,-170],[-30,-10]],OUT,3);L([[160,-170],[160,-10]],OUT,3);P([[-404,-14],[418,-14],[418,14],[-404,14]],'#262626');
    wheel(-260,10,84,t,7,'#cfd3d6');wheel(260,10,84,t,7,'#cfd3d6');
  }
  if(occ){const pos={berlina:[[70,-92],[-85,-92]],coupe:[[20,-86],[-110,-84]],suv:[[40,-200],[-120,-200]]}[kind],hr=kind==='suv'?32:26;
    // amigos detrás con pistola asomando
    const [fx,fy]=pos[1];E(fx,fy,hr,hr*1.1,'#7a4a30');E(fx,fy-hr*.6,hr*1.05,hr*.6,'#111');c.fillRect(fx-hr*1.1,fy-hr*.55,hr*2.2,hr*.3);
    c.save();c.translate(fx+hr*.6,fy+hr*.9);P([[0,0],[70,0],[70,10],[24,10],[22,34],[8,34],[6,10],[0,10]],'#151515');c.restore();
    if(G.carFire&&(t*6)%1<.35){const qx=fx+hr*.6+90,qy=fy+hr*.9+5;const pts=[];for(let i=0;i<14;i++){const an=i*Math.PI/7,rr=i%2?14:46;pts.push([qx+Math.cos(an)*rr*1.4,qy+Math.sin(an)*rr*.7])}P(pts,'#ffd070');E(qx,qy,14,9,'#fff')}
    // SAMARROS delante fumando con el brazo fuera
    const [mx,my]=pos[0];E(mx,my,hr,hr*1.1,'#e3b596');E(mx,my-hr*.55,hr*1.02,hr*.62,'#3a2415');c.fillStyle='#3a2415';c.fillRect(mx-hr,my-hr*.45,hr*2,hr*.25);
    E(mx+hr*.5,my-hr*.05,4,4,'#111');L([[mx+hr*.6,my+hr*.6],[mx+hr*3.2,my+hr*1.6]],'#e3b596',hr*.55);
    L([[mx+hr*3.2,my+hr*1.5],[mx+hr*3.9,my+hr*1.1]],'#eee',5);E(mx+hr*3.95,my+hr*1.08,4,4,'#ff6a2a');
    for(let i=0;i<7;i++){const a=((t*.9+i/7)%1);c.fillStyle=`rgba(230,230,235,${.5*(1-a)})`;c.beginPath();c.arc(mx+hr*4-a*260,my+hr-a*90,8+a*40,0,7);c.fill()}}
  c.restore();
}

// ---------- HUD
function star(x,y,r,fill){const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}P(pts,fill,'#000',5)}
function pistol(cx,cy,s){c.save();c.translate(cx,cy);c.scale(s,s);P([[-58,-28],[52,-28],[56,-6],[-6,-6],[2,42],[-26,46],[-36,-6],[-58,-6]],'#1b1b1b');L([[-18,-6],[-18,8],[6,8]],'#1b1b1b',5);c.restore()}
function hud(t,o){if(G.hudOff)return;o=Object.assign({},o||{},G.hud||{});
  const R0=1040;
  T(`${String(20+Math.floor(t/60)%4).padStart(2,'0')}:${String(Math.floor(t)%60).padStart(2,'0')}`,R0,80,'64px Anton','#eee','#000',8,'right');
  c.fillStyle='#000';c.fillRect(708,108,336,30);c.fillStyle='#777';c.fillRect(712,112,328,22);c.fillStyle='#e8e8e8';c.fillRect(712,112,328*(o.ar??1),22);
  c.fillStyle='#000';c.fillRect(708,148,336,32);c.fillStyle='#4a0d0d';c.fillRect(712,152,328,24);c.fillStyle='#c42a2a';c.fillRect(712,152,328*(o.hp??.85),24);
  T('$'+String(o.money??250000).padStart(8,'0'),R0,262,'78px Anton','#3e9a3a','#000',10,'right');
  E(590,150,82,82,'#000');E(590,150,75,75,'#ececec');pistol(590,150,1.1);T('17',650,222,'34px Anton','#fff','#000',6);
  const st=o.stars??3;for(let i=0;i<6;i++){const lit=(5-i)<st;star(R0-30-i*64,330,28,lit?(Math.floor(t*3)%2&&o.blink?'#999':'#e8b42a'):'#555')}
}
function minimap(cx,cy,r,t){if(G.hudOff)return;
  c.save();c.beginPath();c.arc(cx,cy,r,0,7);c.clip();
  c.fillStyle='#9fb48a';c.fillRect(cx-r,cy-r,2*r,2*r);c.translate(cx,cy);c.rotate(Math.sin(t*.3)*.5);
  const off=(t*30)%110;
  c.strokeStyle='#e6e3da';c.lineWidth=12;for(let k=-4;k<5;k++){L([[-400,k*110-off],[400,k*110-off]],'#e6e3da',12);L([[k*130,-400],[k*130,400]],'#e6e3da',12)}
  c.fillStyle='#3e6fa0';c.fillRect(-400,140-off,800,60);
  c.restore();c.beginPath();c.arc(cx,cy,r,0,7);c.lineWidth=12;c.strokeStyle='#000';c.stroke();
  P([[cx,cy-22],[cx+15,cy+16],[cx,cy+7],[cx-15,cy+16]],'#fff','#000',3);
  E(cx,cy-r,22,22,'#000');T('N',cx,cy-r+11,'28px Anton','#fff');
  if(Math.floor(t*3)%2)E(cx+80,cy-60,11,11,'#d22');
}
function zoneName(s,t,t0){if(G.noZone)return;const a=Math.max(0,Math.min(1,(t-t0)/.4))*Math.max(0,Math.min(1,(t0+3.2-t)/.5));if(a<=0)return;c.globalAlpha=a;T(s,1030,1660,'86px "Pirata One"','#e8e2d0','#000',10,'right');c.globalAlpha=1}

// ---------- personaje simple (silueta de espaldas para pruebas de escala)
function walker(x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);const ph=Math.sin(t*6);
  P([[-30,-230],[-5,-230],[-10+ph*14,0],[-38+ph*14,0]],'#86a4c8');P([[5,-230],[30,-230],[38-ph*14,0],[10-ph*14,0]],'#86a4c8');
  E(-24+ph*14,2,24,10,'#111');E(24-ph*14,2,24,10,'#111');
  P([[-62,-420],[62,-420],[48,-225],[-48,-225]],'#161515');P([[-62,-420],[-84,-260],[-66,-255],[-50,-380]],'#d6a283');P([[62,-420],[84,-260],[66,-255],[50,-380]],'#161515');
  E(0,-470,40,46,'#3a2415');c.restore()}

const Player=(function(){
const S={};let tt=0,chorusT=-9;
let SK='#e3b596',SKD='#c18c6a',SKL='#f0c8aa',HAIR='#3a2415',TEE='#161515',TEED='#0b0a0a',TEEL='#2b2826';
let JN='#86a4c8',JND='#5f7ea6',JNL='#a9c2de';const GOLD='#e5b53a',GOLDD='#9c7414';
const ME={SK:'#e3b596',SKD:'#c18c6a',HAIR:'#3a2415',TEE:'#161515',TEED:'#0b0a0a',TEEL:'#2b2826',JN:'#86a4c8',JND:'#5f7ea6',JNL:'#a9c2de'};
function P(pts,fill,stroke,lw){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||6;c.strokeStyle=stroke;c.stroke()}}
function E(x,y,rx,ry,fill,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(pts,col,w){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function P(pts,fill,stroke,lw){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||6;c.strokeStyle=stroke;c.stroke()}}
function E(x,y,rx,ry,fill,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(pts,col,w){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
const OUT='#0a0807';
function shoe(x,y,flip){
  const f=flip?-1:1;
  P([[x-95*f,y+20],[x+95*f,y+20],[x+100*f,y+62],[x-100*f,y+62]],'#f2f0ec',OUT,5);
  P([[x-90*f,y+22],[x-80*f,y-40],[x-20*f,y-62],[x+40*f,y-58],[x+92*f,y-5],[x+92*f,y+22]],'#121212',OUT,5);
  P([[x-60*f,y-10],[x-10*f,y-40],[x+50*f,y-30],[x+80*f,y+5],[x+10*f,y+10]],'#3a3a3a');
  line([[x-95*f,y+42],[x+95*f,y+42]],'#cfcac2',4);
  // manchas rojas
  c.fillStyle='#8f0d12';for(const [dx,dy,r] of [[-40,-20,13],[20,8,9],[60,-12,7],[-70,30,8],[35,40,10],[-5,-45,6]]){c.beginPath();c.arc(x+dx*f,y+dy,r,0,7);c.fill()}
}

function legs(t){
  // vaqueros (lavado claro, algo anchos)
  P([[395,1120],[540,1120],[535,1300],[528,1720],[400,1725],[392,1300]],JN,OUT,6);
  P([[545,1120],[688,1120],[690,1300],[682,1725],[552,1720],[547,1300]],JN,OUT,6);
  P([[395,1120],[430,1120],[425,1720],[400,1725],[392,1300]],JND);
  P([[545,1120],[575,1120],[572,1720],[552,1720],[547,1300]],JND);
  P([[650,1150],[680,1150],[680,1700],[660,1700]],JNL);
  // rotos en rodillas
  for(const [x,y] of [[460,1390],[620,1395],[455,1450],[625,1460]]){
    c.fillStyle='#efe7dc';c.fillRect(x-38,y-8,76,12);
    c.strokeStyle='#d9cdbd';c.lineWidth=2;for(let k=-34;k<36;k+=8){c.beginPath();c.moveTo(x+k,y-10);c.lineTo(x+k+2,y+8);c.stroke()}
    c.fillStyle=SKD;c.fillRect(x-30,y-4,60,5);
  }
  // pliegues en el bajo
  for(const x of [462,618]){line([[x-60,1650],[x+55,1665]],JND,5);line([[x-60,1685],[x+58,1695]],JND,5)}
  shoe(455,1755,false);shoe(630,1755,true);
  // cinturón
  P([[390,1105],[692,1105],[692,1135],[390,1135]],'#111',OUT,4);
}

function torso(br){
  const sy=1+br*0.012;
  c.save();c.translate(540,1120);c.scale(1,sy);c.translate(-540,-1120);
  P([[330,705],[750,705],[730,900],[690,1120],[390,1120],[350,900]],TEE,OUT,7);
  P([[330,705],[400,705],[395,1120],[390,1120],[350,900]],TEED);
  P([[690,720],[750,705],[730,900],[700,1100]],TEEL);
  line([[450,700],[540,760],[630,700]],'#000',8);
  // pliegues de camiseta ceñida
  line([[420,1000],[500,980]],TEED,5);line([[600,1030],[670,1010]],TEED,5);line([[430,880],[480,900]],TEED,4);
  c.restore();
}

// manga de tatuaje (bufón oscuro + cartas + HA HA) recortada al brazo
function tattooArm(t){
  const arm=[[292,735],[362,735],[372,860],[360,1060],[346,1185],[282,1185],[272,1060],[268,860]];
  P(arm,SK,OUT,7);
  if(S.tattoo){c.save();c.beginPath();c.moveTo(arm[0][0],arm[0][1]);for(const p of arm)c.lineTo(p[0],p[1]);c.closePath();c.clip();
  c.fillStyle='rgba(20,18,20,.55)';c.fillRect(260,720,130,470);
  // humo de fondo
  c.strokeStyle='#141214';c.lineWidth=5;
  for(let k=0;k<9;k++){c.beginPath();const y=740+k*50;c.moveTo(262,y);c.bezierCurveTo(300,y-30,330,y+30,380,y-10);c.stroke()}
  // cara de bufón (diseño propio)
  E(318,935,44,54,'#e9dccb');
  P([[274,900],[296,850],[312,895],[322,840],[336,893],[356,852],[364,905]],'#111');
  for(const [x,y] of [[296,850],[322,840],[356,852]]){E(x,y,7,7,'#111')}
  P([[296,925],[306,912],[316,925],[306,938]],'#111');P([[322,925],[332,912],[342,925],[332,938]],'#111');
  c.beginPath();c.moveTo(290,958);c.quadraticCurveTo(318,995,348,958);c.strokeStyle='#111';c.lineWidth=5;c.stroke();
  line([[300,966],[302,976]],'#111',3);line([[318,972],[318,983]],'#111',3);line([[336,966],[334,976]],'#111',3);
  // carta J
  c.save();c.translate(312,1065);c.rotate(-.18);
  c.fillStyle='#efe6d8';c.fillRect(-34,-46,68,92);c.strokeStyle='#111';c.lineWidth=4;c.strokeRect(-34,-46,68,92);
  c.fillStyle='#111';c.font='bold 40px Archivo,sans-serif';c.textAlign='center';c.fillText('J',0,14);
  c.font='bold 20px Archivo';c.fillText('♠',-20,-24);c.fillText('♠',20,38);c.restore();
  // HA HA
  c.save();c.translate(322,1140);c.rotate(-1.45);c.fillStyle='#111';c.font='bold 30px Archivo';c.textAlign='center';c.fillText('HA HA',0,10);c.restore();
  // sombreado tinta
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(262,720,22,470);
  c.restore();}
  // manga de la camiseta encima
  P([[330,705],[372,720],[382,860],[262,868],[272,750]],TEE,OUT,7);
  P([[262,868],[382,860],[384,872],[262,880]],TEED);
  // mano
  E(314,1218,38,44,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
  line([[296,1232],[330,1232]],SKD,4);
}

function cupArm(t,slosh){
  // brazo izquierdo del personaje (a la derecha de la imagen) levantando el vaso
  P([[708,720],[752,708],[800,860],[770,870]],TEE,OUT,7);
  P([[764,866],[806,856],[836,995],[790,1005]],SK,OUT,6); // brazo
  if(S.cup){
    P([[795,1000],[830,990],[760,880],[728,900]],SK,OUT,6); // antebrazo arriba
    // reloj de oro
    P([[748,890],[778,872],[790,894],[760,912]],GOLD,OUT,4);E(769,892,10,10,'#fff3c4');
    // double cup
    const cx=705,top=715,bot=890;
    P([[cx-62,top],[cx+62,top],[cx+48,bot],[cx-48,bot]],'#f7f5f0',OUT,6);
    P([[cx-66,top-22],[cx+66,top-22],[cx+62,top],[cx-62,top]],'#ffffff',OUT,5);
    line([[cx-56,top+8],[cx+56,top+8]],'#d8d3ca',3);
    // líquido morado con oleaje
    c.save();c.beginPath();c.ellipse(cx,top-22,64,15,0,0,7);c.clip();
    c.fillStyle='#5a1c78';c.fillRect(cx-70,top-40,140,40);
    c.beginPath();c.moveTo(cx-70,top-22);for(let x=-70;x<=70;x+=6){c.lineTo(cx+x,top-24+Math.sin(x/14+t*5)*3*slosh+x*0.06*slosh)}c.lineTo(cx+70,top-40);c.lineTo(cx-70,top-40);c.fillStyle='#8a3bb4';c.fill();
    c.restore();
    c.beginPath();c.ellipse(cx,top-22,64,15,0,0,7);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
    // mano sujetando
    E(cx+40,835,36,42,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
    for(let k=0;k<3;k++)line([[cx+10,812+k*20],[cx+46,812+k*20]],SKD,4);
  }else{
    P([[790,1000],[836,992],[828,1170],[784,1172]],SK,OUT,6);
    P([[784,1120],[818,1118],[818,1150],[782,1152]],GOLD,OUT,4);E(800,1135,10,10,'#fff3c4');
    E(798,1215,36,44,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
  }
}

function eye(x,y,t,blink,chorus,flip){
  const k=chorus?Math.min(1,(tt-chorusT)/0.5):0;
  const h=21*(1-blink);
  // blanco
  c.save();c.beginPath();c.ellipse(x,y,33,Math.max(1,h),0,0,7);c.fillStyle='#f4efe8';c.fill();c.clip();
  const ir=chorus?'#e0161e':'#5a4426';
  E(x+2,y+2,17,17,ir);
  if(chorus){const g=c.createRadialGradient(x+2,y+2,2,x+2,y+2,19);g.addColorStop(0,'#ffd0c0');g.addColorStop(.35,'#ff3030');g.addColorStop(1,'#7a0006');c.fillStyle=g;c.beginPath();c.arc(x+2,y+2,19,0,7);c.fill()}
  E(x+2,y+2,8,8,chorus?'#3a0003':'#000');
  E(x-6,y-6,5,5,'#fff');
  // párpado caído en estribillo
  if(chorus){c.fillStyle=SKD;c.fillRect(x-40,y-30,80,30*0.55*k+ (h<26?0:0))}
  c.restore();
  c.beginPath();c.ellipse(x,y,33,Math.max(1,h),0,Math.PI,0);c.lineWidth=6;c.strokeStyle='#111';c.stroke();
  if(chorus){line([[x-38,y-30*0.55*k+2],[x+38,y-30*0.55*k+2]],'#111',5)}
}

function head(t,br){
  const bob=Math.sin(t*Math.PI*2*93/60/2)*6, tilt=Math.sin(t*0.8)*0.025;
  c.save();c.translate(540,600+bob);c.rotate(tilt+(S.turn||0));c.translate(-540,-600);
  // cuello
  P([[490,560],[590,560],[598,712],[482,712]],SK,OUT,6);P([[490,600],[590,600],[590,640],[490,630]],SKD);
  // cadena con cruz
  c.beginPath();c.moveTo(470,700);c.quadraticCurveTo(540,820,612,700);c.strokeStyle=GOLD;c.lineWidth=5;c.stroke();
  P([[535,775],[545,775],[545,790],[560,790],[560,800],[545,800],[545,835],[535,835],[535,800],[520,800],[520,790],[535,790]],GOLD,GOLDD,2);
  // orejas
  E(416,472,30,46,SK);E(664,472,30,46,SK);E(418,472,14,24,SKD);E(662,472,14,24,SKD);
  // cara
  c.beginPath();c.moveTo(432,380);c.lineTo(648,380);c.lineTo(652,490);c.quadraticCurveTo(646,578,602,614);c.quadraticCurveTo(566,642,540,644);c.quadraticCurveTo(514,642,478,614);c.quadraticCurveTo(434,578,428,490);c.closePath();
  c.fillStyle=SK;c.fill();c.lineWidth=7;c.strokeStyle=OUT;c.stroke();
  P([[425,420],[455,420],[460,590],[440,575]],SKD);
  // mandíbula sombra
  P([[612,530],[646,500],[636,575],[600,612]],SKD);
  const blink=((t%3.7)<0.12)?1-Math.abs((t%3.7)-0.06)/0.06:0;
  if(S.mask){
    // pasamontañas: todo negro menos la franja de los ojos
    c.beginPath();c.moveTo(410,360);c.quadraticCurveTo(540,200,670,360);c.lineTo(668,520);c.quadraticCurveTo(650,620,590,640);c.lineTo(490,640);c.quadraticCurveTo(430,620,412,520);c.closePath();
    c.fillStyle='#101010';c.fill();c.lineWidth=7;c.strokeStyle=OUT;c.stroke();
    P([[440,442],[640,442],[640,508],[440,508]],SK);
    eye(492,475,t,blink,S.chorus);eye(588,475,t,blink,S.chorus);
    c.strokeStyle='#262626';c.lineWidth=3;for(let y=540;y<630;y+=14){line([[450,y],[630,y]],'#1c1c1c',3)}
  }else{
    // cejas
    const dn=S.chorus?6:0;
    P([[446,432],[524,421+dn],[527,443+dn],[450,452]],HAIR);P([[553,421+dn],[634,432],[630,452],[553,443+dn]],HAIR);
    if(S.slit)line([[604,425+dn/2],[598,447+dn/2]],SK,7); // raya en la ceja
    eye(492,475,t,blink,S.chorus);eye(588,475,t,blink,S.chorus);
    // nariz
    line([[550,468],[548,528]],SKD,5);c.beginPath();c.moveTo(516,538);c.quadraticCurveTo(540,560,564,538);c.lineWidth=5;c.strokeStyle=SKD;c.stroke();E(528,544,7,4,'#7a4a3a');E(552,544,7,4,'#7a4a3a');
    // boca
    if(S.sing){const o=4+Math.abs(Math.sin(t*9.7+(S.mph||0)))*20;E(542,578,30,o,'#3a1410');E(542,578+o*.5,18,o*.35,'#b04a4a')}
    else{E(540,590,30,11,'#b97a6b');P([[507,580],[528,572],[540,576],[552,572],[573,580],[540,585]],'#a1645a');c.beginPath();c.moveTo(507,581);c.quadraticCurveTo(540,588,573,581);c.lineWidth=3;c.strokeStyle='#5a2e26';c.stroke()}
    if(S.smoke){line([[582,574],[640,590]],'#eee',8);E(642,590,5,5,'#ff6a2a');for(let i=0;i<9;i++){const a=((t*.45+i/9)%1);c.fillStyle=`rgba(225,225,230,${.45*(1-a)})`;c.beginPath();c.arc(560+a*120+Math.sin(i*3+t*2)*20,570-a*330,14+a*70,0,7);c.fill()}}
    // pelo con flequillo recto
    // laterales rapados (degradado)
    for(const [x0,x1] of [[418,446],[634,662]]){const g=c.createLinearGradient(0,380,0,452);g.addColorStop(0,'rgba(58,36,21,.85)');g.addColorStop(1,'rgba(58,36,21,0)');c.fillStyle=g;c.fillRect(x0,380,x1-x0,72)}
    // pelo corto arriba
    c.beginPath();c.moveTo(418,400);c.lineTo(420,380);c.quadraticCurveTo(432,326,540,322);c.quadraticCurveTo(650,326,660,380);c.lineTo(662,400);c.lineTo(645,398);
    c.lineTo(435,398);c.closePath();c.fillStyle=HAIR;c.fill();c.lineWidth=6;c.strokeStyle=OUT;c.stroke();
    // flequillo recto y corto, borde marcado
    c.fillStyle=HAIR;c.beginPath();c.moveTo(438,392);for(let x=438;x<=642;x+=12){c.lineTo(x+6,402);c.lineTo(x+12,396)}c.lineTo(642,388);c.closePath();c.fill();
    for(let x=455;x<640;x+=24)line([[x,336],[x+4,394]],'#271709',3);
    for(let x=446;x<612;x+=26){const yy=334+Math.pow((x+20-540)/120,2)*46;P([[x,yy],[x+30,yy-7],[x+38,yy+14],[x+10,yy+20]],HAIR);line([[x+4,yy+2],[x+32,yy-3]],'#5a3a22',3)}
    if(S.hat==='cap'){c.beginPath();c.moveTo(414,405);c.quadraticCurveTo(420,290,540,286);c.quadraticCurveTo(660,290,666,405);c.closePath();c.fillStyle=S.hatCol;c.fill();c.lineWidth=6;c.strokeStyle=OUT;c.stroke();
      c.beginPath();c.ellipse(540,404,150,26,0,0,Math.PI*2);c.fillStyle=S.hatCol;c.fill();c.stroke();E(540,330,10,8,'#fff')}
    else if(S.hat==='beanie'){c.beginPath();c.moveTo(412,420);c.quadraticCurveTo(418,270,540,262);c.quadraticCurveTo(662,270,668,420);c.closePath();c.fillStyle=S.hatCol;c.fill();c.lineWidth=6;c.strokeStyle=OUT;c.stroke();
      P([[410,380],[670,380],[670,425],[410,425]],S.hatCol,OUT,5);for(let x=420;x<665;x+=16)line([[x,384],[x,421]],'rgba(0,0,0,.25)',3)}
  }
  // brillo rojo alrededor de los ojos en estribillo
  if(S.chorus){
    const k=Math.min(1,(tt-chorusT)/0.5),pul=.75+.25*Math.sin(t*6);
    for(const x of [492,588]){const g=c.createRadialGradient(x,475,4,x,475,90);g.addColorStop(0,`rgba(255,40,40,${.55*k*pul})`);g.addColorStop(1,'rgba(255,0,0,0)');c.fillStyle=g;c.fillRect(x-90,385,180,180)}
    // destellos
    for(let i=0;i<10;i++){const a=i*2.4+t*1.7,r=40+((i*37+t*60)%60),x=(i%2?588:492)+Math.cos(a)*r,y=475+Math.sin(a)*r*.7,s=3+((i*13+t*20)%6);
      c.fillStyle=`rgba(255,${80+i*10},${60},${k*.9})`;P([[x,y-s*2],[x+s*.5,y-s*.5],[x+s*2,y],[x+s*.5,y+s*.5],[x,y+s*2],[x-s*.5,y+s*.5],[x-s*2,y],[x-s*.5,y-s*.5]],c.fillStyle)}
  }
  c.restore();
}

// casilla de inventario estilo HUD con la pistola

function gunArm(t){
  P([[708,720],[752,708],[792,800],[756,818]],TEE,OUT,7);
  P([[756,790],[796,772],[1000,792],[996,836]],SK,OUT,6);
  P([[880,780],[912,778],[914,830],[882,832]],GOLD,OUT,4);
  if(S.rifle){P([[930,780],[1250,770],[1252,792],[1150,796],[1146,812],[1080,812],[1070,870],[1046,868],[1052,812],[1000,812],[990,852],[962,852],[968,806],[880,812],[870,790]],'#1a1a1a',OUT,3);
    c.save();c.translate(1100,812);c.rotate(.25);c.fillStyle='#1a1a1a';c.fillRect(-14,0,28,70);c.restore();L([[1200,780],[1275,780]],'#1a1a1a',8)}
  else P([[985,772],[1115,772],[1115,796],[1046,796],[1042,846],[1012,846],[1006,796],[985,796]],'#161616',OUT,3);
  E(1000,816,32,28,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
  if(S.fire){const f=(t*93/60*(S.rifle?6:2))%1;if(f<.3){const k=1-f/.3;c.fillStyle=`rgba(255,220,120,${k})`;
    const fx=S.rifle?1300:1170;const pts=[];for(let i=0;i<14;i++){const a=i*Math.PI/7,r=i%2?30:110*k+30;pts.push([fx+Math.cos(a)*r*1.5,784+Math.sin(a)*r*.8])}P(pts,`rgba(255,200,80,${k})`);E(1140,784,26,16,'#fff8d8');
    c.fillStyle=GOLD;c.fillRect(1010+f*140,740-f*200,12,22)}}
}
function phoneArm(t){
  P([[708,720],[752,708],[792,800],[756,818]],TEE,OUT,7);
  P([[756,800],[796,790],[820,620],[780,604]],SK,OUT,6);
  P([[780,604],[820,620],[700,500],[668,520]],SK,OUT,6);
  P([[792,650],[818,660],[812,690],[786,680]],GOLD,OUT,4);
  c.save();c.translate(662,470);c.rotate(-.25);c.fillStyle='#111';c.fillRect(-20,-62,40,124);c.fillStyle='#3a6ea8';c.fillRect(-15,-54,30,100);c.restore();
  E(680,500,32,38,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
}
function sitLegs(){
  P([[395,1110],[540,1110],[538,1240],[388,1240]],JN,OUT,6);P([[545,1110],[688,1110],[694,1240],[547,1240]],JN,OUT,6);
  P([[400,1240],[528,1240],[520,1470],[410,1470]],JN,OUT,6);P([[552,1240],[686,1240],[676,1470],[560,1470]],JN,OUT,6);
  for(const [x,y] of [[464,1250],[618,1250]]){c.fillStyle='#efe7dc';c.fillRect(x-36,y-6,72,10)}
  shoe(462,1500,false);shoe(620,1500,true);
  P([[390,1100],[692,1100],[692,1128],[390,1128]],'#111',OUT,4);
}

return function(x,y,s,t,o){
  Object.assign(S,{chorus:false,mask:false,cup:false,sing:false,smoke:false,phone:false,gun:false,fire:false,sit:false,tattoo:true,slit:true,hat:null,hatCol:'#111',turn:0,mph:0,mirror:false,look:null,rifle:false},o||{});tt=t;
  if(G.chorus&&!S.look)S.chorus=true;const lk=Object.assign({},ME,S.look||{});({SK,SKD,HAIR,TEE,TEED,TEEL,JN,JND,JNL}=lk);
  c.save();c.translate(x,y);c.scale(S.mirror?-s:s,s);c.translate(-540,-1815);
  if(S.sit)sitLegs();else legs(t);
  torso(Math.sin(t*2.2));tattooArm(t);
  if(S.gun)gunArm(t);else if(!S.phone)cupArm(t,1+Math.sin(t*1.3));
  head(t,0);
  if(S.phone)phoneArm(t);
  c.restore();
};
})();

// ---------- personajes secundarios
function npc(x,y,s,t,seed,mode){
  const r=k=>R(seed*13.1+k);
  let tee=['#c23b22','#2a5caa','#eeeeee','#2b8a3e','#e0a020','#6a2a8a','#444'][Math.floor(r(1)*7)],
      pants=['#22263a','#5a6a80','#2a2a2a','#7a6a50'][Math.floor(r(2)*4)],
      skin=['#e0b090','#b07850','#7a4a30','#d8a080'][Math.floor(r(3)*4)];
  if(mode==='yonki'||mode==='run'){tee=['#6b6b60','#5a4a3a','#4a5a4a'][Math.floor(r(5)*3)];pants='#3a3a30';skin='#c9b49a'}
  c.save();c.translate(x,y);c.scale(s,s);
  if(mode==='run'){ // de perfil corriendo
    const ph=Math.sin(t*14+seed);c.rotate(-.18);
    L([[0,-230],[-60*ph,-110],[-50*ph-20,0]],pants,30);L([[0,-230],[60*ph,-110],[50*ph+20,0]],pants,30);
    P([[-45,-420],[45,-420],[40,-220],[-40,-220]],tee,OUT,4);
    L([[0,-400],[-70*ph,-300],[-90*ph,-250]],skin,20);L([[0,-400],[70*ph,-300],[90*ph,-250]],tee,22);
    E(-10,-470,38,44,skin);E(-10,-490,40,28,'#2a2a2a');E(-32,-468,6,8,'#111');
    c.beginPath();c.arc(-38,-438,10,Math.PI,0);c.strokeStyle='#111';c.lineWidth=4;c.stroke();
    L([[-44,-440],[-80,-436]],'#eee',6);E(-82,-436,4,4,'#ff6a2a');
    for(let i=0;i<6;i++){const a=((t*1.2+i/6+seed)%1);c.fillStyle=`rgba(220,220,225,${.45*(1-a)})`;c.beginPath();c.arc(-80+a*180,-440-a*60,8+a*26,0,7);c.fill()}
    for(let i=0;i<3;i++){const a=((t*1.8+i/3+seed)%1);E(-30+a*12,-455+a*70,5,8,`rgba(110,180,255,${1-a})`)}
    c.restore();return}
  let bob=0,ar=0;
  if(mode==='dance'){bob=Math.abs(Math.sin(t*Math.PI*1.55+seed))*14;ar=Math.sin(t*Math.PI*1.55+seed)}
  if(mode==='yonki'){c.rotate(Math.sin(t*1.3+seed)*.12);c.translate(0,0)}
  P([[-40,-230+bob],[-6,-230+bob],[-12,0],[-42,0]],pants);P([[6,-230+bob],[40,-230+bob],[42,0],[12,0]],pants);
  E(-28,2,26,11,'#151515');E(28,2,26,11,'#151515');
  const hun=mode==='yonki'?30:0;
  P([[-62,-410+bob+hun],[62,-410+bob+hun],[52,-225+bob],[-52,-225+bob]],tee,OUT,4);
  if(mode==='dance'){L([[-58,-400+bob],[-110,-500-60*ar+bob],[-100,-580-60*ar+bob]],skin,22);L([[58,-400+bob],[110,-500+60*ar+bob],[100,-580+60*ar+bob]],skin,22)}
  else if(mode==='yonki'){L([[-56,-380+hun],[-60,-300],[-30,-250]],skin,16);L([[56,-380+hun],[62,-300],[34,-250]],skin,16)}
  else{L([[-58,-400+bob],[-74,-250+bob]],skin,22);L([[58,-400+bob],[74,-250+bob]],skin,22)}
  const hy=-470+bob+hun*1.6;E(0,hy,40,46,skin);
  if(r(4)>.5){E(0,hy-24,44,26,['#111','#c22','#2a5caa','#eee'][Math.floor(r(6)*4)]);c.fillRect(-46,hy-22,92,10)}else E(0,hy-28,40,24,'#1a1410');
  if(mode==='yonki'){E(-14,hy+2,8,5,'#7a5a5a');E(14,hy+2,8,5,'#7a5a5a');L([[-12,hy+24],[12,hy+20]],'#5a3a3a',4)}
  else{E(-14,hy,5,6,'#111');E(14,hy,5,6,'#111');if(mode==='dance'){E(0,hy+22,10,6+6*Math.abs(Math.sin(t*9+seed)),'#3a1410')}else L([[-12,hy+22],[12,hy+22]],'#5a3a3a',4)}
  c.restore();
}
function moto(x,y,s,t,col,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(-.22*Math.max(0,Math.sin(t*1.4)));
  wheel(-110,0,54,t,6,'#aaa');wheel(115,0,54,t,6,'#aaa');
  P([[-110,0],[-40,-80],[70,-84],[115,0],[40,-26],[-40,-26]],col,OUT,5);P([[-70,-92],[30,-96],[22,-116],[-60,-112]],'#111');
  L([[80,-84],[96,-150],[128,-160]],'#222',8);
  P([[-30,-110],[20,-110],[46,-240],[-16,-240]],'#1d1d1d',OUT,4);L([[20,-220],[110,-160]],'#1d1d1d',18);
  E(16,-280,40,40,'#d23a2a');P([[30,-292],[58,-292],[58,-266],[34,-266]],'#222');
  L([[-10,-110],[40,-60],[70,-10]],'#2a2a3a',22);
  c.restore();
}
function quad(x,y,s,t,col,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);const b=Math.sin(t*9)*4;
  for(const wx of [-120,120]){E(wx,0,64,64,'#111');E(wx,0,34,34,'#888');for(let k=0;k<12;k++){const a=k*Math.PI/6-t*8;E(wx+Math.cos(a)*62,Math.sin(a)*62,9,9,'#222')}}
  P([[-190,-40+b],[-150,-90+b],[150,-90+b],[195,-40+b],[150,-60+b],[-150,-60+b]],col,OUT,5);
  P([[-60,-100+b],[60,-100+b],[50,-120+b],[-50,-120+b]],'#111');L([[110,-90+b],[130,-150+b],[160,-150+b]],'#222',8);
  P([[-20,-120+b],[30,-120+b],[50,-250+b],[-10,-250+b]],'#2b2b2b',OUT,4);L([[30,-230+b],[140,-150+b]],'#2b2b2b',18);
  E(20,-290+b,40,40,'#f2f2f2');P([[34,-300+b],[62,-300+b],[62,-276+b],[38,-276+b]],'#222');
  c.restore();
}
// ---------- iconos del mapa
function icon(kind,x,y,r){
  c.save();c.translate(x,y);
  E(0,0,r,r,'#000');
  if(kind==='tacon'){E(0,0,r-4,r-4,'#ffffff');P([[-r*.65,r*.2],[-r*.1,r*.2],[r*.35,-r*.42],[r*.62,-r*.42],[r*.62,-r*.18],[r*.2,r*.12],[r*.2,r*.55],[r*.08,r*.55],[r*.04,r*.28],[-r*.6,r*.32]],'#ff4fa3','#000',2)}
  else if(kind==='mision'){E(0,0,r-4,r-4,'#f2c230');T('M',0,r*.38,`${r*1.1}px Anton`,'#111')}
  else if(kind==='piso'){E(0,0,r-4,r-4,'#3fbf4f');P([[-r*.5,0],[0,-r*.5],[r*.5,0],[r*.38,0],[r*.38,r*.45],[-r*.38,r*.45],[-r*.38,0]],'#fff','#000',2)}
  else if(kind==='arma'){E(0,0,r-4,r-4,'#e9e9e9');c.scale(r/60,r/60);P([[-40,-18],[36,-18],[38,-4],[-4,-4],[2,30],[-18,32],[-24,-4],[-40,-4]],'#111')}
  else if(kind==='barber'){E(0,0,r-4,r-4,'#fff');c.save();c.beginPath();c.arc(0,0,r-6,0,7);c.clip();for(let k=-3;k<4;k++)P([[k*r*.4-r,r],[k*r*.4-r+r*.2,r],[k*r*.4+r*.2,-r],[k*r*.4,-r]],'#d22');c.restore()}
  else if(kind==='burger'){E(0,0,r-4,r-4,'#e9e9e9');E(0,-r*.2,r*.6,r*.3,'#c98a3a');c.fillStyle='#5a2a12';c.fillRect(-r*.6,-r*.05,r*1.2,r*.18);E(0,r*.3,r*.6,r*.18,'#c98a3a')}
  else if(kind==='spray'){E(0,0,r-4,r-4,'#e9e9e9');c.fillStyle='#2b8a3e';c.fillRect(-r*.25,-r*.35,r*.5,r*.85);c.fillStyle='#111';c.fillRect(-r*.1,-r*.55,r*.2,r*.2)}
  c.restore();
}
function mission(text,t,y){y=y||1440;const a=Math.min(1,t/.4);c.globalAlpha=a;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(40,y,1000,120);T(text,540,y+75,'46px Archivo','#f2f2f2',null,0);c.globalAlpha=1}


// ---------- vehículos aparcados con detalle
function spokeWheel(x,y,r,col){E(x,y,r,r,'#0d0d0d');E(x,y,r*.78,r*.78,'#1d1d1d');E(x,y,r*.7,r*.7,'#9aa0a6');E(x,y,r*.52,r*.52,'#5a5f64');
  c.strokeStyle='#d7dbde';c.lineWidth=r*.07;for(let k=0;k<5;k++){const a=k*Math.PI*2/5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68);c.stroke()}
  E(x,y,r*.42,r*.42,'rgba(150,150,150,.6)');E(x,y,r*.12,r*.12,'#333')}
function parkedMoto(x,y,s,col,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);
  E(0,64,230,16,'rgba(0,0,0,.5)');
  L([[-40,10],[-70,70]],'#555',8); // pata de cabra
  spokeWheel(-150,0,64);spokeWheel(160,0,64);
  L([[-150,0],[-30,-40]],'#2a2a2a',16); // basculante
  L([[-130,-10],[-20,-30]],'#777',4); // cadena
  P([[-60,-30],[40,-30],[60,-90],[-40,-100]],'#3a3a3a','#000',4); // motor
  for(let k=0;k<4;k++)L([[-40+k*22,-38],[-30+k*22,-92]],'#555',3);
  L([[-30,-40],[-170,-60],[-210,-80]],'#cfd3d6',14);E(-212,-80,14,12,'#222'); // escape
  P([[-30,-110],[90,-130],[120,-100],[60,-80],[-20,-86]],col,'#000',4); // depósito
  L([[-10,-118],[90,-132]],'rgba(255,255,255,.5)',5);
  P([[-130,-100],[-30,-110],[-20,-90],[-120,-84]],'#151515','#000',3); // asiento
  P([[-210,-110],[-130,-104],[-120,-84],[-190,-80]],col,'#000',4); // colín
  E(-212,-104,10,7,'#d41b1b');
  P([[90,-130],[200,-150],[230,-70],[150,-40],[110,-80]],col,'#000',4); // carenado
  P([[170,-150],[205,-190],[215,-150]],'rgba(120,150,180,.7)','#000',3); // cúpula
  E(222,-110,12,18,'#fff7d0');
  L([[150,-60],[160,0]],'#cfd3d6',10);L([[164,-62],[174,0]],'#cfd3d6',10); // horquilla
  E(160,0,30,30,'rgba(120,120,120,.8)');E(-150,0,30,30,'rgba(120,120,120,.8)');
  L([[150,-140],[120,-170],[100,-170]],'#222',6);E(98,-174,10,6,'#222');
  c.restore();
}
function parkedQuad(x,y,s,col,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);
  E(0,70,260,18,'rgba(0,0,0,.5)');
  for(const wx of [-160,170]){E(wx,0,70,70,'#121212');for(let k=0;k<14;k++){const a=k*Math.PI/7;c.save();c.translate(wx+Math.cos(a)*66,Math.sin(a)*66);c.rotate(a);c.fillStyle='#1e1e1e';c.fillRect(-9,-12,18,24);c.restore()}
    E(wx,0,38,38,'#8a8f94');E(wx,0,26,26,'#5a5f64');for(let k=0;k<4;k++)E(wx+Math.cos(k*1.57+.78)*16,Math.sin(k*1.57+.78)*16,4,4,'#222')}
  // suspensiones
  for(const [x0,x1] of [[-160,-120],[170,130]]){c.strokeStyle='#e0a020';c.lineWidth=5;c.beginPath();for(let k=0;k<=8;k++){c.lineTo(x0+(x1-x0)*k/8+(k%2?8:-8),-20-k*9)}c.stroke()}
  P([[-90,-40],[90,-40],[80,-100],[-80,-100]],'#2a2a2a','#000',4); // chasis/motor
  L([[-60,-50],[-200,-60],[-230,-90]],'#cfd3d6',12);
  P([[-250,-60],[-80,-70],[-60,-110],[-120,-120],[-240,-100]],col,'#000',5); // guardabarros trasero
  P([[250,-60],[90,-70],[70,-110],[130,-120],[240,-100]],col,'#000',5); // guardabarros delantero
  P([[-110,-120],[60,-120],[50,-145],[-100,-145]],'#141414','#000',3); // asiento
  P([[60,-120],[120,-125],[110,-170],[70,-160]],col,'#000',4);
  L([[100,-160],[110,-200],[150,-210]],'#222',7);L([[100,-160],[80,-205],[50,-210]],'#222',7);
  for(let k=0;k<4;k++)L([[150+k*24,-122],[150+k*24,-142]],'#333',4);L([[140,-142],[240,-142]],'#333',5); // portabultos
  E(232,-96,14,10,'#fff7d0');E(-246,-86,8,8,'#d41b1b');
  c.restore();
}


// ---------- coche tuneado visto desde atrás
function tunedRear(x,y,s,col,t,nitro,plate){
  c.save();c.translate(x,y);c.scale(s,s);
  const ug=c.createRadialGradient(0,40,10,0,40,320);ug.addColorStop(0,nitro?'rgba(80,180,255,.8)':'rgba(255,60,220,.7)');ug.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=ug;c.beginPath();c.ellipse(0,40,320,70,0,0,7);c.fill();
  for(const wx of [-220,220]){P([[wx-60,-40],[wx+60,-40],[wx+60,50],[wx-60,50]],'#0c0c0c');for(let k=0;k<5;k++)L([[wx-55,-30+k*18],[wx+55,-30+k*18]],'#1d1d1d',3)}
  P([[-270,-30],[270,-30],[250,-150],[170,-230],[-170,-230],[-250,-150]],col,'#000',6);
  P([[-150,-215],[150,-215],[200,-150],[-200,-150]],'#101820');L([[-140,-205],[60,-160]],'rgba(255,255,255,.15)',8);
  P([[-280,-170],[280,-170],[280,-150],[-280,-150]],'#111');L([[-230,-150],[-230,-110]],'#111',10);L([[230,-150],[230,-110]],'#111',10);
  P([[-260,-120],[-110,-120],[-110,-95],[-260,-95]],'#ff1a2a');P([[110,-120],[260,-120],[260,-95],[110,-95]],'#ff1a2a');
  c.shadowColor='#ff1a2a';c.shadowBlur=30;c.fillStyle='#ff6a7a';c.fillRect(-250,-114,130,10);c.fillRect(120,-114,130,10);c.shadowBlur=0;
  P([[-60,-90],[60,-90],[60,-55],[-60,-55]],'#f2f2e6','#000',3);T(plate||'SMRS',0,-62,'32px Anton','#111');
  L([[-200,-60],[200,-60]],'rgba(255,255,255,.35)',5);L([[-60,-225],[-60,-30]],'rgba(255,255,255,.12)',30);L([[60,-225],[60,-30]],'rgba(255,255,255,.12)',30);
  for(const ex of [-90,90]){E(ex,-30,22,16,'#aaa');E(ex,-30,14,10,'#222');
    if(nitro||Math.random()<.15){const f=nitro?1:.5;c.fillStyle=nitro?'rgba(90,170,255,.9)':'rgba(255,150,40,.85)';c.beginPath();c.moveTo(ex-16,-30);c.quadraticCurveTo(ex,-30+(70+Math.random()*40)*f,ex+16,-30);c.fill()}}
  c.restore();
}
function speedo(t,v,nitro){
  const cx=880,cy=1720;c.beginPath();c.arc(cx,cy,150,Math.PI*.75,Math.PI*2.25);c.lineWidth=18;c.strokeStyle='rgba(0,0,0,.6)';c.stroke();
  c.beginPath();c.arc(cx,cy,150,Math.PI*.75,Math.PI*.75+Math.PI*1.5*v/360);c.strokeStyle=v>280?'#ff3a3a':'#7affff';c.stroke();
  const a=Math.PI*.75+Math.PI*1.5*v/360;L([[cx,cy],[cx+Math.cos(a)*130,cy+Math.sin(a)*130]],'#ff3a3a',6);E(cx,cy,14,14,'#ddd');
  T(String(Math.floor(v)),cx,cy+70,'italic 80px Anton','#fff','#000',8);T('KM/H',cx,cy+108,'28px Archivo','#ccc');
  c.fillStyle='rgba(0,0,0,.6)';c.fillRect(640,1580,30,260);c.fillStyle=nitro?'#5ab0ff':'#2a6aa8';const n=nitro?1-((t%12)-7)/3:.8;c.fillRect(644,1584+252*(1-Math.max(0,Math.min(1,n))),22,252*Math.max(0,Math.min(1,n)));T('N2O',655,1870,'26px Anton','#5ab0ff','#000',4);
  T('POS 1/4',60,1450,'italic 90px Anton','#fff','#000',10,'left');T('VUELTA 2/3',60,1530,'italic 54px Anton','#ffd23a','#000',8,'left');
}
function mafioso(x,y,s,t,seed,fall){
  c.save();c.translate(x,y);c.scale(s,s);
  if(fall>0){const k=Math.min(1,fall/.5);c.rotate(k*Math.PI/2*(seed%2?1:-1)*.95);c.translate(0,k*-10)}
  const skin=['#e8c09a','#d9ae88','#c99a74'][seed%3];
  P([[-46,-230],[-8,-230],[-12,0],[-44,0]],'#141414');P([[8,-230],[46,-230],[44,0],[12,0]],'#141414');
  E(-28,2,26,10,'#0a0a0a');E(28,2,26,10,'#0a0a0a');
  P([[-70,-420],[70,-420],[56,-220],[-56,-220]],'#1c1c22','#000',4);P([[-18,-420],[18,-420],[0,-330]],'#f2f2f2');P([[-6,-410],[6,-410],[8,-340],[0,-326],[-8,-340]],'#b01818');
  L([[-66,-410],[-82,-250]],'#1c1c22',24);L([[66,-410],[82,-250]],'#1c1c22',24);E(-82,-240,12,12,skin);E(82,-240,12,12,skin);
  E(0,-475,40,46,skin);E(0,-505,42,22,'#111');P([[-34,-488],[34,-488],[30,-468],[-30,-468]],'#0a0a0a');
  L([[-12,-445],[12,-445]],'#7a4a3a',4);
  c.restore();
}
function pagoda(cx,base,s,col){c.save();c.translate(cx,base);c.scale(s,s);
  for(let i=0;i<5;i++){const w=360-i*55,y=-i*90;c.fillStyle=col;c.fillRect(-w/2+30,y-70,w-60,70);
    P([[-w/2-40,y-60],[-w/2-10,y-90],[w/2+10,y-90],[w/2+40,y-60],[w/2-20,y-70],[-w/2+20,y-70]],col)}
  P([[-10,-450],[10,-450],[4,-540],[-4,-540]],col);c.restore()}
function lanternRow(y0,sag,n,t){for(let i=0;i<n;i++){const u=(i+.5)/n,x=u*W,y=y0+sag*4*u*(1-u)+8*Math.sin(t*2+i),sw=6*Math.sin(t*2.2+i*.7);
  L([[x,y-40],[x+sw,y]],'#222',2);const g=c.createRadialGradient(x+sw,y+34,5,x+sw,y+34,90);g.addColorStop(0,'rgba(255,80,40,.5)');g.addColorStop(1,'rgba(255,80,40,0)');c.fillStyle=g;c.fillRect(x+sw-90,y-56,180,180);
  E(x+sw,y+34,42,34,'#d42828');c.fillStyle='#f2b51e';c.fillRect(x+sw-20,y,40,6);c.fillRect(x+sw-20,y+62,40,6)}}

// ================= ESCENAS
const scenes={
cancha:{t:'La canxa',d:'La canxa de noche, con focos, motos y quads aparcados. SAMARROS canta en el centro mirando a cámara con su gente: 4 colegas con el mismo nivel de detalle. Primero fuman y hablan entre ellos, luego sacan las pistolas y disparan a los yonkis, que salen corriendo.',draw(t){
  const u=.5-.5*Math.cos((G.panT??t)*.4),ss=u*u*(3-2*u),off=-250*ss;
  c.fillStyle=grad(0,900,[[0,'#05060f'],[.7,'#141a33'],[1,'#2a2440']]);c.fillRect(0,0,W,900);
  E(860,200,60,60,'#e9eef2');
  skyline(820,'#0d0e1a',4,200,520,'#f1c86a',t);
  c.save();c.translate(off,0);
  P([[0,700],[560,760],[560,1150],[0,1250]],'#4a4c55');P([[560,760],[1420,760],[1420,1150],[560,1150]],'#575a63');
  for(let x=600;x<1420;x+=120)L([[x,760],[x,1150]],'#4c4f57',3);
  graffiti('WHO IS',300,880,95,'#7ff7ff','#2b7dff','#c22a9a',.05);graffiti('THIS?',300,995,110,'#7ff7ff','#2b7dff','#c22a9a',.05);
  graffiti('SAMARROS',920,990,100,'#fff47a','#ff7a24','#d32323',-.04);
  tag('ALM',700,1110,60,'#2e6b2e',-.2);tag('ZK46',1250,1110,56,'#5a2b8a',.15);
  for(let x=0;x<1420;x+=36){L([[x,700],[x+36,660]],'#333',2);L([[x+36,700],[x,660]],'#333',2)}
  c.fillStyle='#2e2a2e';c.fillRect(0,1150,1420,800);
  P([[600,1150],[1000,1150],[1160,1700],[440,1700]],'#4a2a2a');L([[600,1150],[440,1700]],'#bdb7aa',6);L([[1000,1150],[1160,1700]],'#bdb7aa',6);
  c.fillStyle='#333';c.fillRect(790,820,20,340);P([[690,720],[910,720],[910,850],[690,850]],'#cfcfcf','#111',6);
  c.beginPath();c.ellipse(800,862,52,12,0,0,7);c.strokeStyle='#e0621c';c.lineWidth=6;c.stroke();
  c.restore();
  // focos
  for(const [x,d] of [[40,1],[1040,-1]]){c.fillStyle='#222';c.fillRect(x-8,420,16,900);P([[x-40,400],[x+40,400],[x+40,440],[x-40,440]],'#444');E(x,428,30,12,'#fff6d8');
    const g=c.createLinearGradient(x,430,x+d*500,1500);g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;P([[x-20,430],[x+20,430],[x+d*820,1700],[x+d*80,1700]],g)}
  const cyc=G.cyc??(t%10),shoot=cyc>6,shot=cyc<3.5?'A':cyc<6?'B':'C';
  const crew=[
    {look:{SK:'#c48a64',SKD:'#9a6644',HAIR:'#111',TEE:'#f2f2f2',TEED:'#c9c9c9',TEEL:'#ffffff',JN:'#2a2a2e',JND:'#1a1a1e',JNL:'#3a3a40'},hat:'cap',hatCol:'#111',turn:.08,mph:0},
    {look:{SK:'#e0b090',SKD:'#b88a6a',HAIR:'#1a1410',TEE:'#6e1a22',TEED:'#4e1018',TEEL:'#8a2a32',JN:'#5a6a80',JND:'#46546a',JNL:'#7a8aa0'},hat:'beanie',hatCol:'#555',turn:-.08,mph:1.5},
    {look:{SK:'#8a5a3a',SKD:'#6a4028',HAIR:'#0d0b0a',TEE:'#25344f',TEED:'#18233a',TEEL:'#34466a',JN:'#2a2a2a',JND:'#1a1a1a',JNL:'#3a3a3a'},hat:'cap',hatCol:'#eee',turn:.08,mph:.7},
    {look:{SK:'#d8a888',SKD:'#b08060',HAIR:'#0d0b0a',TEE:'#3a3a3a',TEED:'#262626',TEEL:'#4a4a4a',JN:'#86a4c8',JND:'#5f7ea6',JNL:'#a9c2de'},hat:null,turn:-.08,mph:2.2}];
  const mate=(m,i,x,y,sc,mir)=>Player(x,y,sc,t+i*.37,{look:m.look,hat:m.hat,hatCol:m.hatCol,tattoo:false,slit:false,mirror:mir,turn:shoot?0:m.turn,
      sing:!shoot&&Math.floor((t+i)*1.2)%2===0,mph:m.mph,smoke:!shoot&&i%2===0,cup:!shoot&&i%2===1,gun:shoot,fire:shoot&&cyc>6.4});
  if(shot==='A'){ // plano general: motos y quads aparcados delante, la gente detrás hablando
    parkedMoto(300,1330,.42,'#2a5caa',1);parkedQuad(780,1340,.4,'#2b8a3e',-1);
    mate(crew[0],0,330,1560,.3,false);mate(crew[1],1,440,1580,.32,false);Player(560,1590,.33,t,{smoke:true});mate(crew[2],2,680,1580,.32,false);mate(crew[3],3,790,1560,.3,false);
    parkedMoto(260,1690,.74,'#c22a2a',1);parkedQuad(810,1710,.7,'#e0a020',-1);
  }else if(shot==='B'){ // plano medio: SAMARROS canta con su gente
    mate(crew[0],0,110,1820,.44,true);mate(crew[3],3,970,1820,.44,false);mate(crew[1],1,270,1900,.5,true);mate(crew[2],2,810,1900,.5,false);
    Player(540,1960,.6,t,{sing:true,cup:true});
  }else{ // tiroteo: los yonkis salen corriendo
    const k=(cyc-6)/4;for(const [o,sd] of [[0,31],[-140,32],[-280,33]])npc(-200+k*1500+o,1260,.42,t,sd,'run');
    parkedMoto(110,1360,.45,'#c22a2a',1);parkedQuad(970,1370,.43,'#e0a020',-1);
    mate(crew[0],0,140,1800,.4,true);mate(crew[1],1,330,1830,.42,true);Player(540,1850,.44,t,{sing:true,cup:true});mate(crew[2],2,750,1830,.42,false);mate(crew[3],3,940,1800,.4,false);
  }
  hud(t,{stars:shoot?3:1,blink:shoot});if(shot!=='A'){minimap(190,1720,150,t);icon('mision',270,1640,20)}zoneName('La Canxa',t%10,0.3);
}},
calle:{t:'Calles de barrio',d:'La cámara recorre la calle de noche: casas con porche, garajes con graffitis (uno medio abierto con un coche dentro), cubos, boca de incendios y cables. Luego las tiendas: GROW SHOP con neón verde, ARMERÍA con rejas y BURGER KIN. Los coches pasan con la ventanilla bajada y por la acera van yonkis.',draw(t){
  const u=.5-.5*Math.cos(t*.22),ss=u*u*(3-2*u),off=-1520*ss;
  c.fillStyle=grad(0,1000,[[0,'#07081a'],[1,'#26203e']]);c.fillRect(0,0,W,1000);
  c.save();c.translate(off*.3,0);skyline(900,'#131224',9,250,700,'#e7c37a',t);skyline(900,'#131224',19,250,700,'#e7c37a',t);c.restore();
  c.save();c.translate(off,0);
  // cables y postes
  for(const x of [80,900,1700,2500]){c.fillStyle='#2a2018';c.fillRect(x,560,16,780);c.fillRect(x-60,580,136,10)}
  for(let k=0;k<3;k++){c.beginPath();c.moveTo(80,590+k*10);for(const x of [900,1700,2500])c.quadraticCurveTo(x-400,680+k*10,x,590+k*10);c.strokeStyle='#111';c.lineWidth=3;c.stroke()}
  // casas con garaje
  const houses=[[0,'#7b5b4a'],[420,'#5e6b73'],[840,'#8a6a3a']];
  houses.forEach(([x,col],i)=>{
    P([[x,1000],[x+200,860],[x+400,1000]],'#3b2a2a','#000',4);c.fillStyle=col;c.fillRect(x+10,1000,380,320);
    c.fillStyle='rgba(0,0,0,.25)';for(let y=1010;y<1320;y+=22)c.fillRect(x+10,y,380,3);
    // porche
    c.fillStyle='#4a3a30';c.fillRect(x+240,1150,150,20);for(const px of [x+250,x+375])c.fillRect(px,1170,10,150);
    c.fillStyle=R(i+Math.floor(t/2))>.3?'#ffd98a':'#332';c.fillRect(x+270,1040,90,80);L([[x+315,1040],[x+315,1120]],'#3a2a20',4);
    // garaje
    const open=i===1,gy=1110,gh=210;
    c.fillStyle='#151515';c.fillRect(x+30,gy,190,gh);
    if(open){const g=c.createLinearGradient(0,gy+80,0,gy+gh);g.addColorStop(0,'#ffcf7a');g.addColorStop(1,'#7a5a2a');c.fillStyle=g;c.fillRect(x+30,gy+90,190,gh-90);
      c.save();c.beginPath();c.rect(x+30,gy+90,190,gh-90);c.clip();car('coupe',x+125,gy+gh-10,.32,0,'#3a4a66');c.restore()}
    c.fillStyle='#4a4a4a';const dh=open?90:gh;c.fillRect(x+30,gy,190,dh);for(let k=0;k<dh;k+=24)L([[x+30,gy+k],[x+220,gy+k]],'#363636',3);
    if(!open)tag(['WHO?','SMRS','LA CANXA'][i],x+125,gy+120,40,['#c22a9a','#e0a020','#2b8a3e'][i],-.1);
    // cubos de basura
    for(const bx of [x+232,x+262]){P([[bx-14,1290],[bx+14,1290],[bx+12,1320],[bx-12,1320]],'#2b4a2b','#000',3)}
  });
  // tiendas
  const shop=(x,w,wall,sign)=>{c.fillStyle=wall;c.fillRect(x,860,w,460);c.fillStyle='#111';c.fillRect(x+30,1060,w-60,200);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x+30,1060,w-60,200);
    c.fillStyle='#222';c.fillRect(x+w/2-40,1150,80,170);sign(x,w)};
  shop(1280,420,'#1f3a24',(x,w)=>{ // GROW SHOP
    c.shadowColor='#5bff6a';c.shadowBlur=30;T('GROW SHOP',x+w/2,960,'78px Anton','#7bff8a',null);
    c.save();c.translate(x+w/2,1010);c.strokeStyle='#7bff8a';c.lineWidth=4;
    for(let k=-3;k<=3;k++){c.save();c.rotate(k*.38);c.beginPath();c.ellipse(0,-48+Math.abs(k)*8,9,48-Math.abs(k)*8,0,0,7);c.stroke();c.restore()}c.restore();c.shadowBlur=0;
    for(let k=0;k<4;k++){const px=x+60+k*90;P([[px-18,1250],[px+18,1250],[px+14,1220],[px-14,1220]],'#7a4a2a');for(let j=-2;j<=2;j++)L([[px,1220],[px+j*12,1170]],'#3c9a3c',5)}});
  shop(1700,420,'#3a3a3e',(x,w)=>{ // ARMERÍA
    for(let k=0;k<12;k++)for(let j=0;j<10;j++){c.fillStyle=(k+j)%2?'#444':'#4c4c50';c.fillRect(x+k*35,860+j*20,34,19)}
    c.shadowColor='#ff3a3a';c.shadowBlur=25;T('ARMERÍA',x+w/2,960,'80px Anton','#ff5050',null);c.shadowBlur=0;
    c.save();c.translate(x+w/2,1010);c.scale(.9,.9);P([[-60,-18],[50,-18],[54,-4],[-6,-4],[2,34],[-22,36],[-30,-4],[-60,-4]],'#ff5050');c.restore();
    for(let k=0;k<9;k++)c.fillRect(x+40+k*42,1060,6,200);c.fillStyle='#999';for(let k=0;k<9;k++)c.fillRect(x+40+k*42,1060,6,200)});
  shop(2120,460,'#b8261e',(x,w)=>{ // BURGER KIN
    P([[x,860],[x+w,860],[x+w,900],[x,900]],'#f2b51e');
    c.save();c.translate(x+w/2,980);E(0,-20,120,40,'#f2b51e');c.fillStyle='#6a2a12';c.fillRect(-120,-6,240,22);E(0,26,120,22,'#f2b51e');c.restore();
    T('BURGER KIN',x+w/2,995,'72px Anton','#fff','#6a2a12',8);
    c.fillStyle='#f6e6c8';c.fillRect(x+40,1080,w-80,40);T('24H',x+w-70,1050,'40px Anton','#f2b51e',null)});
  // boca de incendios
  P([[1250,1320],[1270,1320],[1272,1360],[1248,1360]],'#c22','#000',3);E(1260,1318,14,8,'#c22');
  c.restore();
  c.fillStyle='#3a383d';c.fillRect(0,1320,W,90);
  npc(150,1400,.5,t,11,'yonki');npc(860,1405,.5,t,12,'yonki');npc(((t*40)%1300)-100,1410,.5,t,13,'yonki');
  c.fillStyle='#262428';c.fillRect(0,1410,W,510);
  for(let k=0;k<8;k++){const x=((k*220-t*600)%1300+1300)%1300-150;c.fillStyle='#d8d2b0';c.fillRect(x,1680,110,14)}
  const cyc=t%9;
  if(cyc<4.5)car('suv',-500+cyc/4.5*2100,1620,1.0,t,'gold',true);
  else{c.save();c.translate(W,0);c.scale(-1,1);car('berlina',-500+(cyc-4.5)/4.5*2100,1640,1.0,t,'#1b1c1f',true);c.restore()}
  hud(t,{stars:3,blink:true});minimap(190,1720,150,t);zoneName(ss<.5?'Los Garajes':'La Tienda',t%9,0.2);
}},
japon:{t:'Japón',d:'Carrera callejera de noche en Tokio: cámara detrás del coche tuneado de SAMARROS (alerón, luces de neón bajo el coche, escapes que escupen fuego), rivales tuneados delante, neones en japonés a los lados, asfalto mojado y marcador de carrera con velocímetro, nitro, posición y vuelta. Con el nitro todo se vuelve azul y las líneas de velocidad se estiran.',draw(t){
  const cyc=t%12,nitro=cyc>7&&cyc<10,on=cyc>1.2,v=nitro?320+Math.sin(t*20)*8:180+cyc*12;
  const sh=nitro?(Math.random()-.5)*10:0;c.save();c.translate(sh,sh);
  c.fillStyle=grad(0,900,[[0,'#05030c'],[1,'#3a0f4a']]);c.fillRect(-20,-20,W+40,940);
  skyline(900,'#140a1c',11,300,800,on?'#ff9ae8':'#2a2a3a',t);
  // calle en perspectiva
  const vx=540,vy=900;c.fillStyle='#0d0a12';c.fillRect(-20,900,W+40,H);P([[vx-30,vy],[vx+30,vy],[W+400,H],[-400,H]],'#15111a');
  for(let k=0;k<14;k++){const z=((k/14)+t*(nitro?2.2:1.2))%1,y=vy+(H-vy)*z*z,w=8+z*z*60;P([[vx-w*.2,y],[vx+w*.2,y],[vx+w*.25,y+w*1.4],[vx-w*.25,y+w*1.4]],'#e8e2c0')}
  // edificios laterales con neones japoneses
  const signs=[['日本','#ff4fe0'],['夜','#ffe94a'],['速','#4affff'],['電気','#ff8a3a'],['本物','#7bff7b'],['走','#ff4a6a']];
  for(const side of [-1,1])for(let i=0;i<6;i++){const z=((i/6)+t*(nitro?.9:.45))%1,sc=.25+z*1.6,x=vx+side*(120+z*z*900),y=vy-40-sc*220;
    const [w2,col]=signs[(i+(side>0?3:0))%6];c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle='#0c0810';c.fillRect(-50,0,100,w2.length*100+30);
    c.shadowColor=col;c.shadowBlur=on?30:0;c.strokeStyle=on?col:'#333';c.lineWidth=6;c.strokeRect(-50,0,100,w2.length*100+30);
    [...w2].forEach((ch,j)=>T(ch,0,95+j*100,'900 80px "Noto Sans JP",sans-serif',on?col:'#2a2a2a'));c.shadowBlur=0;c.restore()}
  // líneas de velocidad
  c.strokeStyle=nitro?'rgba(120,200,255,.6)':'rgba(255,255,255,.18)';c.lineWidth=3;
  for(let i=0;i<(nitro?40:16);i++){const a=R(i)*Math.PI*2,r0=200+((t*900+i*97)%700);c.beginPath();c.moveTo(vx+Math.cos(a)*r0,vy+Math.sin(a)*r0*.6);c.lineTo(vx+Math.cos(a)*(r0+180),vy+Math.sin(a)*(r0+180)*.6);c.stroke()}
  // rivales
  tunedRear(vx-140+Math.sin(t*.9)*60,1120,.32,'#e8e8e8',t,false,'R2');
  tunedRear(vx+170+Math.sin(t*1.1+1)*50,1060,.24,'#ffd21e',t,false,'TKY');
  tunedRear(vx+20+Math.sin(t*.7+2)*40,1000,.17,'#2a7aff',t,false,'JDM');
  // coche de SAMARROS
  tunedRear(vx+Math.sin(t*.8)*90,1560,1.0,'#7a1aa8',t,nitro,'SMRS');
  if(nitro){c.fillStyle='rgba(60,140,255,.18)';c.fillRect(-20,-20,W+40,H+40);T('¡NITRO!',540,700,'italic 150px Anton','#7affff','#002a5a',14)}
  // interruptor que enciende la ciudad
  if(cyc<2.2){c.save();c.translate(540,500);P([[-70,-110],[70,-110],[70,110],[-70,110]],'#ddd','#000',6);P([[-26,-70],[26,-70],[26,70],[-26,70]],'#222');
    P(on?[[-22,-66],[22,-66],[22,0],[-22,0]]:[[-22,0],[22,0],[22,66],[-22,66]],on?'#3c3':'#c33');T(on?'ON':'OFF',0,160,'60px Anton','#fff','#000',8);c.restore()}
  c.restore();
  speedo(t,v,nitro);zoneName('Tokio',cyc,0.4);
}},
pekin:{t:'Pekín',d:'Misión en Pekín. 1) Reunión con la mafia en un salón rojo con farolillos: SAMARROS y sus 4 colegas a un lado y el jefe con sus hombres al otro. 2) De repente sacan los fusiles de asalto y caen todos los mafiosos. 3) Salen a la calle, con la pagoda de fondo, y se van en el SUV dorado mientras suben las estrellas.',draw(t){
  const cyc=t%13;
  const crewL=[{SK:'#c48a64',SKD:'#9a6644',HAIR:'#111',TEE:'#f2f2f2',TEED:'#c9c9c9',TEEL:'#fff',JN:'#2a2a2e',JND:'#1a1a1e',JNL:'#3a3a40',hat:'cap',hc:'#111'},
    {SK:'#e0b090',SKD:'#b88a6a',HAIR:'#1a1410',TEE:'#6e1a22',TEED:'#4e1018',TEEL:'#8a2a32',JN:'#5a6a80',JND:'#46546a',JNL:'#7a8aa0',hat:'beanie',hc:'#555'},
    {SK:'#8a5a3a',SKD:'#6a4028',HAIR:'#0d0b0a',TEE:'#25344f',TEED:'#18233a',TEEL:'#34466a',JN:'#2a2a2a',JND:'#1a1a1a',JNL:'#3a3a3a',hat:'cap',hc:'#eee'},
    {SK:'#d8a888',SKD:'#b08060',HAIR:'#0d0b0a',TEE:'#3a3a3a',TEED:'#262626',TEEL:'#4a4a4a',JN:'#86a4c8',JND:'#5f7ea6',JNL:'#a9c2de',hat:null}];
  if(cyc<8){
    const fire=cyc>4,shake=fire&&cyc<6.5?(Math.random()-.5)*16:0;c.save();c.translate(shake,shake);
    // salón rojo
    c.fillStyle=grad(0,1300,[[0,'#3a0606'],[1,'#7a1010']]);c.fillRect(-20,-20,W+40,1340);
    for(let x=60;x<W;x+=240){c.fillStyle='#2a0404';c.fillRect(x,300,20,1000);c.strokeStyle='#c9952a';c.lineWidth=3;c.strokeRect(x-60,360,140,140)}
    T('龍',540,560,'900 220px "Noto Sans SC",sans-serif','rgba(230,180,60,.35)');
    lanternRow(140,60,6,t+(fire?t*3:0));
    c.fillStyle='#2a1410';c.fillRect(-20,1300,W+40,640);for(let i=0;i<8;i++)L([[0,1330+i*70],[W,1330+i*70]],'#3a1c14',3);
    // mesa redonda
    E(540,1430,250,70,'#5a1a0a');E(540,1420,250,64,'#7a2a12');E(540,1418,200,48,'#f2ece0');
    E(500,1400,24,18,'#e8e8e8');E(590,1405,18,14,'#c9952a');
    // mafia (derecha)
    const maf=[[700,1600,.95,1,0],[870,1620,1.0,2,.15],[1010,1660,1.0,3,.3],[690,1800,1.1,4,.45],[920,1860,1.15,5,.6]];
    for(const [x,y,sc,sd,d] of maf){const fl=fire?Math.max(0,cyc-4.3-d):0;mafioso(x,y,sc,t,sd,fl)}
    if(!fire){c.fillStyle='#fff';c.beginPath();c.ellipse(880,1020,130,70,0,0,7);c.fill();T('¿Traes el dinero?',880,1035,'34px Archivo','#111')}
    // SAMARROS y sus 4 colegas (izquierda)
    const pos=[[90,1650,.36],[420,1650,.36],[150,1830,.4],[400,1850,.4]];
    pos.forEach(([x,y,sc],i)=>{const m=crewL[i];Player(x,y,sc,t+i*.3,{look:m,hat:m.hat,hatCol:m.hc,tattoo:false,slit:false,gun:fire,rifle:true,fire:fire&&cyc<6.8,smoke:!fire&&i%2===0,turn:fire?0:.06})});
    Player(270,1930,.44,t,{gun:fire,rifle:true,fire:fire&&cyc<6.8,smoke:!fire,chorus:fire});
    if(fire&&cyc<6.8&&Math.floor(t*12)%2){c.fillStyle='rgba(255,220,150,.12)';c.fillRect(-20,-20,W+40,H+40)}
    c.restore();
    hud(t,{stars:fire?Math.min(5,2+Math.floor((cyc-4)*1.5)):0,blink:fire,ar:1});
    mission(fire?'¡Elimina a la mafia!':'Reúnete con la mafia en Pekín.',cyc%4,620);
  }else{
    // huida en el SUV dorado
    const k=(cyc-8)/5;
    c.fillStyle=grad(0,1100,[[0,'#140a24'],[1,'#a83a3a']]);c.fillRect(0,0,W,1100);
    E(240,260,70,70,'#f2e6c8');skyline(1100,'#2a1030',5,150,500,'#ffb070',t);
    pagoda(760,1100,1.3,'#1a0c1c');lanternRow(160,80,6,t);
    c.fillStyle='#2a1a20';c.fillRect(0,1100,W,820);c.fillStyle='#3a2a30';c.fillRect(0,1100,W,60);
    for(let j=0;j<8;j++){const x=((j*220-t*900)%1300+1300)%1300-150;c.fillStyle='#d8c08a';c.fillRect(x,1600,110,14)}
    for(let i=0;i<10;i++){const a=((t*1.5+i/10)%1);c.fillStyle=`rgba(200,170,140,${.4*(1-a)})`;c.beginPath();c.arc(-300+k*1900-460-a*300,1650-a*80,20+a*70,0,7);c.fill()}
    car('suv',-300+k*1900,1640,1.05,t,'gold',true);
    hud(t,{stars:6,blink:true,ar:.6,hp:.7});minimap(190,1720,150,t);mission('Huye de la zona.',cyc-8,1300);zoneName('Pekín',cyc-8,0.2);
  }
}},
penthouse:{t:'Penthouse',d:'SAMARROS sentado en el sofá: primero fuma con el vaso en la mano, luego habla por teléfono y al final saca la pistola y dispara al ritmo. Ventanales, vistas de la ciudad, luz naranja y la tableta de chocolate en la mesa.',draw(t){
  c.fillStyle='#2b160e';c.fillRect(0,0,W,H);
  c.fillStyle=grad(120,1150,[[0,'#120b20'],[1,'#3b1d38']]);c.fillRect(60,120,960,1030);
  skyline(1150,'#1c1022',31,300,880,'#ffcf7a',t);
  for(let x=60;x<=1020;x+=240){c.fillStyle='#120804';c.fillRect(x-8,120,16,1030)}c.fillRect(60,600,960,14);
  const g=c.createRadialGradient(540,700,50,540,800,900);g.addColorStop(0,'rgba(255,140,40,.35)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='#5a2e1a';c.fillRect(0,1150,W,770);for(let i=0;i<12;i++)L([[0,1180+i*60],[W,1180+i*60]],'#4a2414',3);
  E(900,380,70,40,'#f2b860');c.fillStyle='#222';c.fillRect(896,420,8,820);
  // sofá
  P([[60,1000],[1020,1000],[1020,1380],[60,1380]],'#1b1b1f','#000',6);P([[30,1080],[140,1080],[140,1560],[30,1560]],'#232329','#000',6);P([[940,1080],[1050,1080],[1050,1560],[940,1560]],'#232329','#000',6);
  P([[120,1360],[960,1360],[960,1560],[120,1560]],'#26262c','#000',6);
  const cyc=t%12,m=cyc<4?0:cyc<8?1:2;
  Player(540,1811,.62,t,{sit:true,cup:m===0,smoke:m===0,phone:m===1,gun:m===2,fire:m===2,chorus:false});
  P([[110,1372],[970,1372],[970,1462],[110,1462]],'#2c2c33','#000',6);L([[540,1376],[540,1458]],'#1b1b1f',4);
  // mesa con chocolate
  P([[300,1700],[780,1700],[740,1790],[340,1790]],'#d9d4cc','#000',5);
  c.save();c.translate(540,1730);c.rotate(-.08);c.fillStyle='#5a2e14';c.fillRect(-90,-34,180,56);for(let k=-60;k<=60;k+=30)L([[k,-34],[k,22]],'#3a1c0a',4);L([[-90,-6],[90,-6]],'#3a1c0a',4);c.restore();
  if(m===1){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(60,640,960,110);T('"Sí… ya voy pa la canxa"',540,712,'italic 50px Archivo','#f2f2f2')}
  hud(t,{stars:m===2?2:0,money:Math.floor(5000+(t%12)/12*245000)});zoneName('Ático',t%12,0.3);
}},
terror:{t:'Castillo y bosque',d:'Bosque con niebla, luz azulada y castillo al fondo. Los yonkis huyen fumando y llorando, y dos asesinos de diseño propio les persiguen entre los árboles: el encapuchado con una hoz y el de la máscara de porcelana con una cadena. Relámpagos al ritmo del bombo.',draw(t){
  const flash=(t%2.56)<.08?1:0;
  c.fillStyle=grad(0,1200,[[0,'#050914'],[1,'#1c2c46']]);c.fillRect(0,0,W,H);
  E(760,360,150,150,'#d9e4ef');const g=c.createRadialGradient(760,360,100,760,360,400);g.addColorStop(0,'rgba(170,200,255,.35)');g.addColorStop(1,'rgba(170,200,255,0)');c.fillStyle=g;c.fillRect(300,0,900,800);
  c.fillStyle='#0b0f18';c.fillRect(250,640,560,560);for(const x of [230,500,770]){c.fillRect(x,520,100,680);for(let k=0;k<4;k++)c.fillRect(x+k*28,495,16,30)}
  P([[480,520],[550,380],[620,520]],'#0b0f18');for(const [x,y] of [[300,760],[560,700],[680,900]]){c.fillStyle=R(x+Math.floor(t*2))>.2?'#ffb84a':'#332';c.fillRect(x,y,30,46)}
  const tree=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#05070c';c.lineCap='round';
    const br=(l,w,d)=>{if(d>5)return;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);c.stroke();c.save();c.translate(0,-l);c.rotate(-.45);br(l*.72,w*.65,d+1);c.rotate(.9);br(l*.7,w*.65,d+1);c.restore()};br(220,30,0);c.restore()};
  tree(90,1300,1.3);tree(1000,1300,1.4);tree(300,1350,.9);tree(820,1360,1);
  c.fillStyle='#0a0e14';c.fillRect(0,1250,W,670);
  // persecución: los yonkis huyen y los asesinos les siguen
  if(!G.noChase){
  const run=(t*320)%2000,gl=.6+.4*Math.sin(t*5);
  c.save();c.translate(W,0);c.scale(-1,1);
  npc(run-200,1640,.62,t,21,'run');npc(run-380,1660,.6,t,22,'run');
  const fx=run-800;
  c.save();c.translate(fx,1700);c.rotate(.08);P([[-100,0],[100,0],[70,-360],[0,-470],[-70,-360]],'#101014');E(0,-380,40,46,'#050507');
  E(14,-384,7,7,`rgba(120,200,255,${gl})`);E(-14,-384,7,7,`rgba(120,200,255,${gl})`);L([[60,-260],[170,-330]],'#3a2a1a',8);c.beginPath();c.arc(200,-330,50,Math.PI*1.05,Math.PI*1.75);c.strokeStyle='#c9cdd2';c.lineWidth=10;c.stroke();c.restore();
  c.save();c.translate(fx-260,1700);c.rotate(.08);P([[-95,0],[95,0],[80,-320],[-80,-320]],'#1a1418');E(0,-395,60,74,'#e9e4da');
  E(-22,-405,11,15,'#111');E(22,-405,11,15,'#111');L([[-18,-350],[18,-350]],'#111',4);L([[10,-468],[-6,-420],[14,-398],[2,-360]],'#5a5a5a',3);
  L([[70,-260],[150,-250]],'#1a1418',24);c.strokeStyle='#8a8f94';c.lineWidth=6;c.beginPath();for(let k=0;k<12;k++){const xx=150+k*14,yy=-250+Math.sin(k*.9+t*8)*14+k*6;k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();
  c.restore();
  c.restore();
  }
  for(let i=0;i<10;i++){const x=((i*170+t*40)%1400)-200;c.fillStyle='rgba(160,180,210,.13)';c.beginPath();c.ellipse(x,1460+R(i)*300,320,70,0,0,7);c.fill()}
  if(flash){c.fillStyle='rgba(220,235,255,.55)';c.fillRect(0,0,W,H)}
  if(G.v13)T('VIERNES 13',540,560,'120px Anton','#d22','#000',12);
  hud(t,{stars:4,hp:.35,blink:true});zoneName('Bosque Negro',t%6,0.2);
}},
coches:{t:'Los tres coches',d:'Berlina deportiva negra de 4 puertas, coupé de 2 puertas y SUV de los 2000 en dorado metalizado. Todos con las proporciones de esos modelos, ruedas que giran y suspensión que rebota, pero sin logos ni parrillas de marca.',draw(t){
  c.fillStyle=grad(0,H,[[0,'#2a1f1a'],[1,'#0e0b09']]);c.fillRect(0,0,W,H);
  const rows=[['berlina','BERLINA E60 · 530d','#1b1c1f'],['coupe','COUPÉ E92 · 330d','#4b5f78'],['suv','SUV DORADO · 2002',grad(0,0,[[0,'#f6dd8a']])]];
  rows.forEach(([k,lab,col],i)=>{const y=420+i*560;c.fillStyle='#1a1512';c.fillRect(0,y+80,W,90);
    for(let j=0;j<8;j++){const x=((j*170-t*500)%1360+1360)%1360-140;c.fillStyle='#c9c1a8';c.fillRect(x,y+120,80,8)}
    car(k,540,y+40,1.05,t,k==='suv'?'gold':col);if(!G.noLabels)T(lab,540,y-210,'64px Anton',GOLD,'#000',8)});
}},
mapa:{t:'Mapa',d:'Mapa de la ciudad como en el menú de pausa: zonas del videoclip, la ruta de la misión y sus iconos (tacón, misión, piso franco, armería, barbería, hamburguesería y spray), con su leyenda debajo.',draw(t){
  c.fillStyle='#3f6f9e';c.fillRect(0,0,W,H);
  const land=[[140,260],[620,180],[960,320],[1000,760],[900,1240],[560,1380],[160,1280],[80,820]];
  P(land,'#a9bb8c','#2b3a22',6);
  c.save();c.beginPath();c.moveTo(land[0][0],land[0][1]);land.forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.clip();
  for(let k=0;k<16;k++){L([[0,200+k*80],[W,140+k*80]],'#e9e6da',9);L([[80+k*70,0],[140+k*70,H]],'#e9e6da',9)}
  L([[60,980],[1040,700]],'#3f6f9e',40);
  const Z=[[300,420,'#c9a6a0','LA CANXA'],[720,420,'#c08a8a','PEQUEÑO TOKIO'],[300,1000,'#8aa08a','BOSQUE NEGRO'],[720,1060,'#c2b0d0','ÁTICO'],[520,760,'#b0a090','LOS GARAJES']];
  for(const [x,y,col] of Z){c.globalAlpha=.6;E(x,y,170,150,col);c.globalAlpha=1}
  c.restore();
  const Z2=[[300,420,'LA CANXA'],[720,420,'PEQUEÑO TOKIO'],[300,1000,'BOSQUE NEGRO'],[720,1060,'ÁTICO'],[520,760,'LOS GARAJES']];
  for(const [x,y,n] of Z2)T(n,x,y-70,'40px Anton','#fff','#000',7);
  const route=[[520,760],[300,420],[720,420],[720,1060],[300,1000]];
  const prog=(t%8)/8*(route.length-1);c.strokeStyle='#ffd23a';c.lineWidth=10;c.beginPath();c.moveTo(...route[0]);
  for(let i=1;i<=Math.floor(prog);i++)c.lineTo(...route[i]);const k=Math.floor(prog),f=prog-k;if(k<route.length-1)c.lineTo(route[k][0]+(route[k+1][0]-route[k][0])*f,route[k][1]+(route[k+1][1]-route[k][1])*f);c.stroke();
  const items=[['tacon',380,520],['mision',300,350],['piso',560,820],['arma',780,500],['barber',650,1120],['burger',260,1080],['spray',370,460],['mision',760,1000]];
  for(const [k2,x,y] of items)icon(k2,x,y,34);
  if(Math.floor(t*3)%2)P([[520,730],[540,780],[520,768],[500,780]],'#fff','#000',3);
  c.fillStyle='#000';c.fillRect(0,0,W,110);T('MAPA',60,82,'70px Anton','#eee',null,0,'left');T('PAUSA',1020,82,'56px Anton','#e8b42a',null,0,'right');
  c.fillStyle='rgba(0,0,0,.85)';c.fillRect(0,1440,W,480);
  const leg=[['tacon','Tacón'],['mision','Misión'],['piso','Piso franco'],['arma','Armería'],['barber','Barbería'],['burger','Hamburguesería'],['spray','Graffiti']];
  leg.forEach(([k2,n],i)=>{const x=i%2?600:80,y=1520+Math.floor(i/2)*100;icon(k2,x+30,y,32);T(n,x+90,y+14,'40px Archivo','#eee',null,0,'left')});
  mission('Ve a LA CANXA y reúne a tu gente.',t%8,1290);
}},
hud:{t:'HUD',d:'Hora, chaleco, vida, dinero, pistola con 17 balas, estrellas de búsqueda, minimapa con iconos y nombre de zona en letra gótica. Cada elemento aparece y desaparece según la escena.',draw(t){
  c.fillStyle=grad(0,H,[[0,'#4a6a3a'],[1,'#2a3a22']]);c.fillRect(0,0,W,H);
  const st=Math.floor(t)%7;hud(t,{stars:st,hp:.5+.5*Math.abs(Math.sin(t*.4)),ar:Math.abs(Math.cos(t*.3)),money:Math.floor(t*12345)%99999999,blink:true});
  minimap(220,1660,180,t);icon('mision',300,1580,22);icon('piso',150,1720,22);icon('tacon',260,1760,22);zoneName('La Canxa',t%5,0.2);
  T('MISIÓN SUPERADA',540,900,'100px Anton',GOLD,'#000',12);T('+$1.000.000',540,1010,'70px Anton','#3e9a3a','#000',10);
  mission('Ve al PISO FRANCO.',t%5);
}}
};
