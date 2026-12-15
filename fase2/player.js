const Player=(function(){
const S={};let tt=0,chorusT=-9;
const SK='#d6a283',SKD='#b07c5c',SKL='#e8bb9c',HAIR='#3a2415',TEE='#161515',TEED='#0b0a0a',TEEL='#2b2826';
const JN='#86a4c8',JND='#5f7ea6',JNL='#a9c2de',GOLD='#e5b53a',GOLDD='#9c7414';
function P(pts,fill,stroke,lw){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||6;c.strokeStyle=stroke;c.stroke()}}
function E(x,y,rx,ry,fill,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(pts,col,w){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
const OUT='#0a0807';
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
  c.save();c.beginPath();c.moveTo(arm[0][0],arm[0][1]);for(const p of arm)c.lineTo(p[0],p[1]);c.closePath();c.clip();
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
  c.restore();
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
  const h=26*(1-blink);
  // blanco
  c.save();c.beginPath();c.ellipse(x,y,36,Math.max(1,h),0,0,7);c.fillStyle='#f4efe8';c.fill();c.clip();
  const ir=chorus?'#e0161e':'#2a1a12';
  E(x+2,y+2,19,19,ir);
  if(chorus){const g=c.createRadialGradient(x+2,y+2,2,x+2,y+2,19);g.addColorStop(0,'#ffd0c0');g.addColorStop(.35,'#ff3030');g.addColorStop(1,'#7a0006');c.fillStyle=g;c.beginPath();c.arc(x+2,y+2,19,0,7);c.fill()}
  E(x+2,y+2,8,8,chorus?'#3a0003':'#000');
  E(x-6,y-6,5,5,'#fff');
  // párpado caído en estribillo
  if(chorus){c.fillStyle=SKD;c.fillRect(x-40,y-30,80,30*0.55*k+ (h<26?0:0))}
  c.restore();
  c.beginPath();c.ellipse(x,y,36,Math.max(1,h),0,Math.PI,0);c.lineWidth=6;c.strokeStyle='#111';c.stroke();
  if(chorus){line([[x-38,y-30*0.55*k+2],[x+38,y-30*0.55*k+2]],'#111',5)}
}

function head(t,br){
  const bob=Math.sin(t*Math.PI*2*93/60/2)*6, tilt=Math.sin(t*0.8)*0.025;
  c.save();c.translate(540,600+bob);c.rotate(tilt);c.translate(-540,-600);
  // cuello
  P([[490,560],[590,560],[598,712],[482,712]],SK,OUT,6);P([[490,600],[590,600],[590,640],[490,630]],SKD);
  // cadena con cruz
  c.beginPath();c.moveTo(470,700);c.quadraticCurveTo(540,820,612,700);c.strokeStyle=GOLD;c.lineWidth=5;c.stroke();
  P([[535,775],[545,775],[545,790],[560,790],[560,800],[545,800],[545,835],[535,835],[535,800],[520,800],[520,790],[535,790]],GOLD,GOLDD,2);
  // orejas
  E(422,470,24,40,SK);E(658,470,24,40,SK);E(422,470,12,22,SKD);E(658,470,12,22,SKD);
  // cara
  c.beginPath();c.moveTo(430,380);c.lineTo(650,380);c.lineTo(655,500);c.quadraticCurveTo(640,590,590,620);c.lineTo(490,620);c.quadraticCurveTo(440,590,425,500);c.closePath();
  c.fillStyle=SK;c.fill();c.lineWidth=7;c.strokeStyle=OUT;c.stroke();
  P([[425,420],[455,420],[460,590],[440,575]],SKD);
  // mandíbula sombra
  P([[470,600],[610,600],[590,620],[490,620]],SKD);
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
    P([[452,432],[522,424+dn],[524,438+dn],[455,446]],HAIR);P([[558,424+dn],[628,432],[625,446],[556,438+dn]],HAIR);
    line([[604,425+dn/2],[598,447+dn/2]],SK,7); // raya en la ceja
    eye(492,475,t,blink,S.chorus);eye(588,475,t,blink,S.chorus);
    // nariz
    line([[540,480],[532,535],[548,542]],SKD,6);
    // boca
    if(S.sing){const o=4+Math.abs(Math.sin(t*9.7))*20;E(542,578,30,o,'#3a1410');E(542,578+o*.5,18,o*.35,'#b04a4a')}
    else{c.beginPath();c.moveTo(505,575);c.quadraticCurveTo(540,582,580,570);c.lineWidth=6;c.strokeStyle='#6d3b2e';c.stroke()}
    if(S.smoke){for(let i=0;i<9;i++){const a=((t*.45+i/9)%1);c.fillStyle=`rgba(225,225,230,${.45*(1-a)})`;c.beginPath();c.arc(560+a*120+Math.sin(i*3+t*2)*20,570-a*330,14+a*70,0,7);c.fill()}}
    // pelo con flequillo recto
    // laterales rapados (degradado)
    for(const [x0,x1] of [[418,446],[634,662]]){const g=c.createLinearGradient(0,380,0,452);g.addColorStop(0,'rgba(58,36,21,.85)');g.addColorStop(1,'rgba(58,36,21,0)');c.fillStyle=g;c.fillRect(x0,380,x1-x0,72)}
    // pelo corto arriba
    c.beginPath();c.moveTo(418,400);c.lineTo(420,380);c.quadraticCurveTo(432,326,540,322);c.quadraticCurveTo(650,326,660,380);c.lineTo(662,400);c.lineTo(645,398);
    c.lineTo(435,398);c.closePath();c.fillStyle=HAIR;c.fill();c.lineWidth=6;c.strokeStyle=OUT;c.stroke();
    // flequillo recto y corto, borde marcado
    c.fillStyle=HAIR;c.beginPath();c.moveTo(438,392);for(let x=438;x<=642;x+=12){c.lineTo(x+6,402);c.lineTo(x+12,396)}c.lineTo(642,388);c.closePath();c.fill();
    for(let x=455;x<640;x+=24)line([[x,336],[x+4,394]],'#271709',3);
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
  P([[985,772],[1115,772],[1115,796],[1046,796],[1042,846],[1012,846],[1006,796],[985,796]],'#161616',OUT,3);
  E(1000,816,32,28,SK);c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
  if(S.fire){const f=(t*93/60*2)%1;if(f<.3){const k=1-f/.3;c.fillStyle=`rgba(255,220,120,${k})`;
    const pts=[];for(let i=0;i<14;i++){const a=i*Math.PI/7,r=i%2?22:70*k+20;pts.push([1150+Math.cos(a)*r*1.4,784+Math.sin(a)*r*.7])}P(pts,`rgba(255,200,80,${k})`);E(1140,784,26,16,'#fff8d8');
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
  Object.assign(S,{chorus:false,mask:false,cup:false,sing:false,smoke:false,phone:false,gun:false,fire:false,sit:false},o||{});tt=t;
  c.save();c.translate(x-540*s,y-1815*s);c.scale(s,s);
  if(S.sit)sitLegs();else legs(t);
  torso(Math.sin(t*2.2));tattooArm(t);
  if(S.gun)gunArm(t);else if(!S.phone)cupArm(t,1+Math.sin(t*1.3));
  head(t,0);
  if(S.phone)phoneArm(t);
  c.restore();
};
})();
