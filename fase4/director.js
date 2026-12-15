// ===================== ESCENAS NUEVAS =====================
const sc=scenes;
function dark(c1,c2){c.fillStyle=grad(0,H,[[0,c1],[1,c2]]);c.fillRect(-40,-40,W+80,H+80)}
function bokeh(t,n,cols){for(let i=0;i<n;i++){const x=R(i)*W,y=R(i*3.3)*H*.8,r=20+R(i*7)*60;c.fillStyle=cols[i%cols.length];c.globalAlpha=.12+.08*Math.sin(t+i);c.beginPath();c.arc(x+Math.sin(t*.3+i)*20,y,r,0,7);c.fill()}c.globalAlpha=1}
// SAMARROS en primer plano encendiendo el porro
function closeBlunt(t,u,dur){
  dark('#0c0a18','#24122a');bokeh(t,24,['#ff4fe0','#4affff','#ffd23a']);
  const s=1.9;Player(540,800+1335*s,s,t,{smoke:true});
  const fl=.8+.2*Math.sin(t*40);c.fillStyle='#ffb02a';c.beginPath();c.ellipse(540+(640-540)*s+40,800+(590-480)*s,14*fl,30*fl,0,0,7);c.fill();
  c.fillStyle='#fff3b0';c.beginPath();c.ellipse(540+(640-540)*s+40,800+(590-480)*s+6,6,14,0,0,7);c.fill();
  const w=Math.max(0,(u-(dur-.45))/.45);if(w>0){c.fillStyle=`rgba(230,230,235,${w})`;c.fillRect(0,0,W,H)}
}
function cupClose(t){
  dark('#1a0a24','#3a0f4a');bokeh(t,20,['#b04aff','#ff4fe0']);
  const s=2.4;Player(540-(705-540)*s,900+(1815-800)*s,s,t,{cup:true});
}
function nocta(t,u){
  dark('#140808','#050303');const g=c.createRadialGradient(540,1000,50,540,1000,700);g.addColorStop(0,'rgba(120,100,100,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.translate(540,1000);const s=1.1+.04*kick(t+22.7);c.scale(s,s);c.rotate(-.06+Math.sin(t)*.02);
  P([[-430,90],[430,90],[440,150],[-440,150]],'#f2f0ec','#000',6);L([[-420,122],[420,122]],'#cfcac2',5);
  P([[-410,90],[-390,-60],[-210,-160],[-60,-180],[80,-60],[410,-10],[430,90]],'#141414','#000',6);
  P([[-300,0],[-120,-90],[120,-40],[300,10],[100,40]],'#2e2e2e');
  P([[-210,-160],[-60,-180],[-20,-100],[-180,-60]],'#d9d9d9');
  for(let i=0;i<6;i++)L([[-160+i*34,-136+i*12],[-110+i*34,-156+i*12]],'#eee',7);
  c.fillStyle='#8f0d12';const n=u>1.6?16:7;for(let k=0;k<n;k++){const x=(R(k)-.5)*700,y=(R(k*5)-.5)*200,r=14+R(k*9)*38;c.beginPath();c.arc(x,y,r,0,7);c.fill();for(let j=0;j<4;j++){const a=R(k*3+j)*6.3,d=r*(1.3+R(k+j));c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.25,0,7);c.fill()}}
  c.restore();
}
function choco(t,u){
  dark('#2b160e','#1a0c06');
  c.fillStyle='#6a3a1e';c.fillRect(0,1050,W,870);for(let i=0;i<10;i++)L([[0,1080+i*80],[W,1080+i*80]],'#5a2e14',4);
  // tableta
  c.save();c.translate(360,1380);c.rotate(-.12);c.fillStyle='#4a2410';c.fillRect(-230,-130,460,260);c.strokeStyle='#2e1406';c.lineWidth=8;
  for(let k=-150;k<=150;k+=75)L([[k,-130],[k,130]],'#2e1406',8);L([[-230,0],[230,0]],'#2e1406',8);c.fillStyle='#c9a24a';c.fillRect(-230,60,460,70);T('CHOCOLATE',0,112,'50px Anton','#4a2410');c.restore();
  // taza
  P([[640,1120],[900,1120],[880,1420],[660,1420]],'#f2ece0','#000',6);c.beginPath();c.arc(910,1260,70,-1.2,1.2);c.lineWidth=22;c.strokeStyle='#f2ece0';c.stroke();
  E(770,1122,130,24,'#6a3418');T('¿CACAO?',770,1300,'60px Anton','#6a3418');
  // mano mojando el chocolate
  const dip=Math.max(0,Math.sin(u*3));c.save();c.translate(770,1000+dip*90);P([[-30,-300],[30,-300],[36,-60],[-36,-60]],'#c48a64','#000',5);E(0,-40,46,52,'#c48a64');c.fillStyle='#4a2410';c.fillRect(-22,-10,44,60);c.restore();
  for(let i=0;i<5;i++){const a=((u*1.6+i/5)%1);E(700+i*30,1110-a*120,7,10,`rgba(106,52,24,${1-a})`)}
  T('¿ColaCao?',540,700,'italic 90px Anton','#fff','#000',10);
}
function retroOverlay(t,u){
  const cols=[['#c22a2a','#f2f2f2'],['#f2f2f2','#2a5caa'],['#1a1a1a','#e0a020']];
  cols.forEach(([a,b],k)=>{const x=200+k*340,y=700+Math.sin(t*3+k)*30;c.save();c.translate(x,y);c.rotate(Math.sin(t*2+k)*.08);
    P([[-140,40],[140,40],[144,62],[-146,62]],'#f2f0ec','#000',4);P([[-134,40],[-126,-20],[-60,-60],[-14,-66],[26,-24],[134,-6],[140,40]],a,'#000',4);
    P([[-60,-60],[-14,-66],[0,-30],[-50,-14]],b);P([[20,-20],[134,-6],[138,20],[60,10]],b);
    c.restore();T(`$${(k+2)*250}`,x,y+130,'60px Anton','#3e9a3a','#000',8)});
}
function barber(t,u){
  dark('#2a2c30','#141518');
  for(let y=0;y<1500;y+=70){const off=(y/70)%2?70:0;for(let x=-off;x<W;x+=140){c.fillStyle=`rgb(${60+R(x+y)*25|0},${64+R(x+y)*25|0},${70+R(x+y)*25|0})`;c.fillRect(x+4,y+4,132,62)}}
  for(const cx of [180,900]){c.fillStyle='#0c1424';c.fillRect(cx-90,220,180,320);c.beginPath();c.ellipse(cx,220,90,90,0,Math.PI,0);c.fill();E(cx+30,200,36,36,'#dfe6ee')}
  for(const cx of [80,1000]){c.fillStyle='#3a2a1a';c.fillRect(cx-10,660,20,90);const f=1+.25*Math.sin(t*23+cx);P([[cx-26,660],[cx,660-80*f],[cx+26,660]],'#ff8a1e');P([[cx-12,660],[cx,660-44*f],[cx+12,660]],'#ffe08a');
    const g=c.createRadialGradient(cx,620,10,cx,620,260);g.addColorStop(0,'rgba(255,150,40,.35)');g.addColorStop(1,'rgba(255,150,40,0)');c.fillStyle=g;c.fillRect(cx-260,360,520,520)}
  // espejo y poste de barbero
  P([[340,240],[740,240],[740,700],[340,700]],'#c9952a','#000',6);P([[356,256],[724,256],[724,684],[356,684]],'#8a98a6');
  c.save();c.beginPath();c.rect(960,560,80,420);c.clip();c.fillStyle='#f2f2f2';c.fillRect(960,560,80,420);const off=(t*140)%80;for(let k=-2;k<8;k++){const y=560+k*80+off;P([[960,y],[1040,y-50],[1040,y-20],[960,y+30]],'#d22')}c.restore();
  c.fillStyle='#c9952a';c.fillRect(952,540,96,24);c.fillRect(952,976,96,24);
  c.fillStyle='#1e1a18';c.fillRect(0,1500,W,420);
  // silla
  P([[330,1150],[750,1150],[760,1560],[320,1560]],'#7a1a1a','#000',6);c.fillStyle='#999';c.fillRect(520,1560,40,140);E(540,1710,160,24,'#777');
  // SAMARROS sentado con capa
  const s=.62;Player(540,1500+(1815-1110)*s-30,s,t,{sit:true});
  P([[440,1222],[640,1222],[790,1560],[290,1560]],'#f2f2f2','#000',5);
  // barbero
  const bl={SK:'#e0b090',SKD:'#b88a6a',HAIR:'#1a1410',TEE:'#6e1a22',TEED:'#4e1018',TEEL:'#8a2a32',JN:'#5a6a80',JND:'#46546a',JNL:'#7a8aa0'};
  Player(830,1720,.5,t+.4,{look:bl,hat:'beanie',hatCol:'#555',tattoo:false,slit:false,turn:-.1,sing:Math.floor(t*1.5)%2===0,mph:1});
  // maquinilla y pelos cayendo
  const mx=640+Math.sin(t*6)*30,my=740;P([[mx-20,my-40],[mx+20,my-40],[mx+16,my+40],[mx-16,my+40]],'#222','#000',3);L([[mx+16,my+20],[800,960]],'#222',5);
  for(let i=0;i<18;i++){const a=((t*.8+i/18)%1);c.fillStyle='#3a2415';c.fillRect(470+R(i)*140,760+a*500,4,12)}
  T('BARBERÍA',540,170,'110px Anton','#c9952a','#000',10);
}
function sirens(t,a){const k=Math.floor(t*5)%2;c.globalAlpha=a*.35;c.fillStyle=k?'#2a4aff':'#ff2a2a';c.fillRect(0,0,W/2,H);c.fillStyle=k?'#ff2a2a':'#2a4aff';c.fillRect(W/2,0,W/2,H);c.globalAlpha=1}
function spiral(t,a){c.save();c.globalAlpha=a*.45;c.translate(540,900);c.rotate(t*2);for(let k=0;k<16;k++){c.beginPath();c.arc(0,0,(k*60+t*200)%960,0,7);c.lineWidth=26;c.strokeStyle=k%2?'#ff50c8':'#3a0a5a';c.stroke()}c.restore();c.globalAlpha=1}
function redVignette(t){const p=.5+.5*Math.sin(t*8),g=c.createRadialGradient(540,960,400,540,960,1200);g.addColorStop(0,'rgba(200,0,0,0)');g.addColorStop(1,`rgba(200,0,0,${.45+.25*p})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
function conjuro(t){c.save();c.translate(540,1680);for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,0,400-k*70,100-k*18,0,0,7);c.lineWidth=6;c.strokeStyle='#ff3a3a';c.shadowColor='#ff0000';c.shadowBlur=30;c.stroke()}
  for(let j=0;j<12;j++){const a=j*Math.PI/6+t*1.5;L([[Math.cos(a)*300,Math.sin(a)*75],[Math.cos(a)*400,Math.sin(a)*100]],'#ff6a6a',5)}c.restore();c.shadowBlur=0}
function bang(t,t0){const u=t-t0;if(u<0)return;const s=1+.6*Math.exp(-u*8);c.save();c.translate(540+Math.sin(t*90)*10*Math.exp(-u*3),620);c.scale(s,s);T('¡BANG!',0,60,'190px Anton','#ffd23a','#000',16);c.restore();
  if(u<.15){c.fillStyle=`rgba(255,255,255,${1-u/.15})`;c.fillRect(0,0,W,H)}}
const OUTRO=['Who is this!!!!!','Y en esta andamos con el mixtape','Lyricas prestas','Están en mi libreta','Líneas moras','Como la molly (woh)','Se tumbaron los polis (ah)'];
const OUTT=[95.3,96.9,103.1,105.7,109.3,111.4,114.5];
function libreta(t){
  c.fillStyle='#f5efdc';c.fillRect(0,0,W,H);for(let y=260;y<H;y+=80)L([[0,y],[W,y]],'#9cc0e0',3);L([[150,0],[150,H]],'#e07070',4);
  for(let y=120;y<H;y+=200){E(60,y,26,26,'#1a1a1a')}
  T('MIXTAPE',620,190,'italic 90px Anton','#c22a2a',null);
  let y=420;OUTRO.forEach((s,i)=>{const t0=OUTT[i];if(t<t0)return;const frac=Math.min(1,(t-t0)/1.4);c.save();c.beginPath();c.rect(180,y-80,860*frac+20,110);c.clip();
    c.save();c.translate(190,y);c.rotate(-.02);T(s,0,0,'italic 700 62px Archivo','#1a2a6a',null,0,'left');c.restore();c.restore();y+=160});
  // casete
  c.save();c.translate(780,1660);c.rotate(.1);P([[-200,-110],[200,-110],[200,110],[-200,110]],'#222','#000',6);P([[-160,-80],[160,-80],[160,20],[-160,20]],'#e8b22e');
  for(const x of [-80,80]){c.save();c.translate(x,-30);c.rotate(t*3);E(0,0,34,34,'#fff');for(let k=0;k<6;k++){c.rotate(Math.PI/3);c.fillStyle='#222';c.fillRect(-4,-30,8,14)}c.restore()}
  T('SAMARROS',0,90,'40px Anton','#e8b22e');c.restore();
  for(let i=0;i<5;i++){const x=200+i*90,y=1650;c.fillStyle='#1a2a6a';c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?14:32;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}
}
function killer1(x,y,s,t){const gl=.6+.4*Math.sin(t*5);c.save();c.translate(x,y);c.scale(s,s);P([[-100,0],[100,0],[70,-360],[0,-470],[-70,-360]],'#101014');E(0,-380,40,46,'#050507');
  E(14,-384,7,7,`rgba(120,200,255,${gl})`);E(-14,-384,7,7,`rgba(120,200,255,${gl})`);L([[60,-260],[170,-330]],'#3a2a1a',8);c.beginPath();c.arc(200,-330,50,Math.PI*1.05,Math.PI*1.75);c.strokeStyle='#c9cdd2';c.lineWidth=10;c.stroke();c.restore()}
function killer2(x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);P([[-95,0],[95,0],[80,-320],[-80,-320]],'#1a1418');E(0,-395,60,74,'#e9e4da');
  E(-22,-405,11,15,'#111');E(22,-405,11,15,'#111');L([[-18,-350],[18,-350]],'#111',4);L([[10,-468],[-6,-420],[14,-398],[2,-360]],'#5a5a5a',3);
  L([[-70,-260],[-150,-250]],'#1a1418',24);c.strokeStyle='#8a8f94';c.lineWidth=6;c.beginPath();for(let k=0;k<12;k++){const xx=-150-k*14,yy=-250+Math.sin(k*.9+t*8)*14+k*6;k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();c.restore()}
function slashers(t,u){
  G.noChase=true;G.noZone=true;sc.terror.draw(t);G.noChase=false;G.noZone=false;
  const a=Math.min(1,u/3);
  killer1(60+a*80,1840,1.85,t);killer2(1020-a*80,1840,1.85,t);
  Player(540,1880,.62,t,{chorus:true});
}
function grito(t,u){
  const k=Math.min(1,u/1.05),z=1+2.6*k*k,hy=1880-1815*.62+480*.62;
  c.save();const sh=30*k;c.translate(540+(Math.random()-.5)*sh,hy+(Math.random()-.5)*sh);c.scale(z,z);c.translate(-540,-hy);slashers(t,4);c.restore();
  c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,0,0,${.35*k})`;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
  for(let i=0;i<8;i++){const y=R(i+Math.floor(t*20))*H;c.drawImage(cv,0,y,W,30,(Math.random()-.5)*60*k,y,W,30)}
  const s=1+.5*Math.exp(-u*6);c.save();c.translate(540,960);c.scale(s,s);T('AHHHHHH',0,60,'200px Anton','#fff','#000',16);c.restore();
  if(u>1.1){c.fillStyle='#000';c.fillRect(0,0,W,H)}
}
function intro(t){
  c.fillStyle='#000';c.fillRect(0,0,W,H);
  if(t<1.7){graffiti('SAMARROS',540,880,140,'#fff47a','#ff7a24','#d32323',-.04);T('CARGANDO...',1000,1700,'60px Anton','#ddd',null,0,'right');
    c.fillStyle='#333';c.fillRect(80,1760,920,26);c.fillStyle='#3e9a3a';c.fillRect(80,1760,920*Math.min(1,t/1.6),26);
    if(t<.4){c.fillStyle=`rgba(0,0,0,${1-t/.4})`;c.fillRect(0,0,W,H)}}
  else{G.hudOff=true;sc.cancha.draw(.4+(t-1.7)*.8);G.hudOff=false;T('presenta',540,300,'italic 60px Archivo','#fff','#000',6)}
}
function finale(t,u){
  G.hudOff=true;G.noZone=true;G.panT=4.6;G.cyc=4.5;sc.cancha.draw(t);G.panT=undefined;G.cyc=undefined;G.noZone=false;
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,H);
  if(u>.4){const s=1+.5*Math.exp(-(u-.4)*8);c.save();c.translate(540,620);c.scale(s,s);T('MISSION PASSED!',0,0,'130px Anton','#e8b42a','#000',14);c.restore()}
  if(u>1.1){const s=1+.4*Math.exp(-(u-1.1)*8);c.save();c.translate(540,760);c.scale(s,s);T('RESPECT +99',0,0,'96px Anton','#ffffff','#000',12);c.restore()}
  const f=Math.min(1,Math.max(0,(t-132.6)/2.6));if(f>0){c.fillStyle=`rgba(0,0,0,${f})`;c.fillRect(0,0,W,H)}
}
function overlayCar(t,kind,x,y,col,dir){c.save();if(dir<0){c.translate(W,0);c.scale(-1,1)}car(kind,x,y,1,t,col,false);c.restore()}

// ===================== HUD SEGÚN LA CANCIÓN =====================
function hudFor(t){
  let st=0;for(const [a,v] of [[17.7,1],[19.6,2],[48.6,3],[68.6,4],[81.3,5],[83.6,6]])if(t>=a)st=v;
  if(t>=114.5)st=Math.max(0,6-Math.floor((t-114.5)/.6)-1);
  const last=Math.max(...[17.7,19.6,48.6,68.6,81.3,83.6].filter(x=>x<=t),-9);
  let m;if(t<25.6)m=4200+t*37;else if(t<39.6)m=5130+(250000-5130)*Math.min(1,(t-25.6)/14);else if(t<63)m=250000;
  else if(t<73.7)m=250000-[64,65.5,67.1,68.6,70.8,72.1].filter(x=>t>=x).length*26500;else m=91000+Math.max(0,t-83.6)*1500;
  let hp=.92;if(t>=40&&t<51.7)hp=.75;if(t>=78.7&&t<83.6)hp=.55;if(t>=83.6&&t<88)hp=.55+.4*(t-83.6)/4.4;if(t>=118.8)hp=Math.max(.12,.92-(t-118.8)/4);
  return {stars:st,blink:(t-last)<2||(t>=83.6&&t<93.4),money:Math.floor(m),hp,ar:t>=68.6?1:0};
}

// ===================== GUION (sincronizado con la canción) =====================
// [inicio, fin, función(t global, u local)]
const SHOTS=[
 [0,3.3,(t,u)=>{G.hudOff=true;intro(u)}],
 [3.3,4.6,(t,u)=>{G.hudOff=true;closeBlunt(t,u,1.3)}],
 [4.6,7.6,(t,u)=>sc.japon.draw(2+u)],
 [7.6,9.6,(t,u)=>sc.japon.draw(1.1+u)],
 [9.6,10.0,(t,u)=>{G.hudOff=true;cupClose(t)}],
 [10.0,10.9,(t,u)=>sc.japon.draw(7.2+u)],
 [10.9,12.1,(t,u)=>sc.pekin.draw(1+u)],
 [12.1,13.0,(t,u)=>sc.calle.draw(15+u*.2)],
 [13.0,16.5,(t,u)=>{sc.calle.draw(.5+u);c.fillStyle='rgba(20,60,120,.35)';c.fillRect(0,1300,W,620);for(let i=0;i<30;i++){const a=((u*.7+i/30)%1);c.strokeStyle='rgba(200,230,255,.7)';c.lineWidth=3;c.beginPath();c.arc(R(i)*W,1900-a*600,6+R(i*2)*14,0,7);c.stroke()}}],
 [16.5,19.6,(t,u)=>{G.carFire=true;sc.calle.draw(4.5+u);G.carFire=false}],
 [19.6,22.7,(t,u)=>{sc.calle.draw(11+u*.5);if(u>1)overlayCar(t,'coupe',-500+(u-1)/2*2100,1760,'#4b5f78',-1)}],
 [22.7,25.6,(t,u)=>{G.hudOff=true;nocta(t,u)}],
 [25.6,29.9,(t,u)=>sc.penthouse.draw(u)],
 [29.9,33.6,(t,u)=>sc.penthouse.draw(4+u)],
 [33.6,35.0,(t,u)=>{G.hudOff=true;choco(t,u)}],
 [35.0,36.7,(t,u)=>sc.penthouse.draw(8+u)],
 [36.7,39.6,(t,u)=>{sc.penthouse.draw(1+u);spiral(t,Math.min(1,u/.5))}],
 [39.6,51.7,(t,u)=>{G.v13=t>=43.3&&t<46;sc.terror.draw(u);G.v13=false;if(t>=44.3&&t<45.9)conjuro(t)}],
 [51.7,53.0,(t,u)=>sc.cancha.draw(.5+u)],
 [53.0,54.7,(t,u)=>sc.japon.draw(7.5+u)],
 [54.7,58.0,(t,u)=>sc.cancha.draw(3.5+u*.75)],
 [58.0,59.3,(t,u)=>sc.cancha.draw(4.5+u)],
 [59.3,60.5,(t,u)=>sc.pekin.draw(5+u)],
 [60.5,61.4,(t,u)=>sc.cancha.draw(6.6+u)],
 [61.4,63.0,(t,u)=>{G.hudOff=true;sc.mapa.draw(1+u)}],
 [63.0,65.5,(t,u)=>sc.calle.draw(u)],
 [65.5,68.6,(t,u)=>{sc.calle.draw(12+u*.2);retroOverlay(t,u)}],
 [68.6,70.8,(t,u)=>sc.calle.draw(11.4+u*.3)],
 [70.8,73.7,(t,u)=>{sc.calle.draw(7+u);const k=u/2.9;for(const [o,sd] of [[0,41],[-160,42]])npc(-200+k*1500+o,1480,.6,t,sd,'run')}],
 [73.7,78.7,(t,u)=>barber(t,u)],
 [78.7,82.0,(t,u)=>{sc.calle.draw(.3+u);redVignette(t)}],
 [82.0,83.6,(t,u)=>{sc.cancha.draw(7+u);redVignette(t);bang(t,82.0)}],
 [83.6,84.9,(t,u)=>{G.hudOff=true;closeBlunt(t,u,1.3)}],
 [84.9,87.9,(t,u)=>sc.japon.draw(7+u)],
 [87.9,89.9,(t,u)=>sc.pekin.draw(4.4+u)],
 [89.9,91.2,(t,u)=>{G.noLabels=true;sc.coches.draw(u);G.noLabels=false}],
 [91.2,92.4,(t,u)=>sc.pekin.draw(8.3+u)],
 [92.4,93.4,(t,u)=>sc.calle.draw(15+u*.2)],
 [93.4,95.3,(t,u)=>{sc.cancha.draw(4+u);sirens(t,1)}],
 [95.3,96.9,(t,u)=>{const z=1+1.3*Math.min(1,u/.5);c.save();c.translate(540,940);c.scale(z,z);c.translate(-300,-940);sc.cancha.draw(.01);c.restore();sirens(t,.6)}],
 [96.9,114.5,(t,u)=>{G.hudOff=true;libreta(t)}],
 [114.5,118.8,(t,u)=>{sc.cancha.draw(1+u*.5);sirens(t,Math.max(0,1-u/3))}],
 [118.8,123.5,(t,u)=>slashers(t,u)],
 [123.5,125.0,(t,u)=>{G.hudOff=true;grito(t,u)}],
 [125.0,999,(t,u)=>{G.hudOff=true;finale(t,u)}],
];
const CHORUS=[[3.3,13.0],[51.7,61.4],[83.6,93.4]];
function kick(t){let lo=0,hi=KICKS.length-1,i=-1;while(lo<=hi){const m=(lo+hi)>>1;if(KICKS[m]<=t){i=m;lo=m+1}else hi=m-1}return i<0?0:Math.exp(-(t-KICKS[i])/.14)}
function subtitle(t){if(t>=97.7&&t<114.3)return;let hit=null;for(const q of LYR)if(t>=q[0]&&t<q[1]+.1)hit=q;if(hit){const s=hit[2];{c.font='700 52px Archivo';c.textAlign='center';
  const words=s.split(' ');let lines=[''];for(const w of words){const tst=(lines[lines.length-1]+' '+w).trim();if(c.measureText(tst).width>940&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=tst}
  lines.forEach((ln,i)=>T(ln,540,1480+i*62-(lines.length-1)*62,'700 52px Archivo','#f2f2f2','#000',9))}}}
function toOld(t){for(let i=1;i<WARP.length;i++){const [o0,n0]=WARP[i-1],[o1,n1]=WARP[i];if(t<n1)return o0+(o1-o0)*(t-n0)/(n1-n0)}return t}
function interlude(t){const u=t-15;G.chorus=false;G.hud=hudFor(13);G.hudOff=false;G.noLabels=true;sc.coches.draw(u);G.noLabels=false;
  const a=Math.min(1,u/.4)*Math.min(1,(3.2-u)/.4);c.globalAlpha=Math.max(0,a);T('SAMARROS',540,1830,'120px Anton',GOLD,'#000',12);c.globalAlpha=1;hud(13,{})}
function frameMain(tReal){
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowBlur=0;
  const t=toOld(tReal);
  G.chorus=CHORUS.some(([a,b])=>t>=a&&t<b);G.hud=hudFor(t);G.hudOff=false;
  const sh=SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
  const z=1+.022*kick(tReal);c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);
  sh[2](t,t-sh[0]);
  c.restore();
  if(G.chorus&&!G.hudOff){c.fillStyle='rgba(140,0,0,.10)';c.fillRect(0,0,W,H)}
  subtitle(tReal);
}

// ===================== INTRO DE 12 SEGUNDOS =====================
const INTRO=12.42,BAR=2.55419;
function kickI(t){return kick(t)}
function titleCard(s,y,size,col,u){const sc=1+.5*Math.exp(-u*8);c.save();c.translate(540,y);c.scale(sc,sc);T(s,0,0,`${size}px Anton`,col,'#000',12);c.restore()}
function intro12(t){
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowBlur=0;G.hudOff=true;G.chorus=false;G.hud=hudFor(0);
  const z=1+.025*kickI(t);c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);
  if(t<2.6){intro(Math.min(1.69,t*.66))}
  else if(t<2.6+BAR){const u=t-2.6;sc.cancha.draw(.3+u*.9);titleCard('LA CANXA',300,110,'#fff',u)}
  else if(t<2.6+2*BAR){const u=t-2.6-BAR;G.noLabels=true;sc.coches.draw(u);G.noLabels=false;titleCard('SAMARROS',1830,130,GOLD,u)}
  else if(t<2.6+3*BAR){const u=t-2.6-2*BAR;sc.japon.draw(2+u);titleCard('WHO IS THIS?',620,110,'#7ff7ff',u)}
  else{const u=t-2.6-3*BAR;dark('#0a0a10','#000');
    const k=Math.min(1,u/.5);c.save();c.translate(540,900);c.scale(.4+.6*k,.4+.6*k);graffiti('SAMARROS',0,40,150,'#fff47a','#ff7a24','#d32323',-.04);c.restore();
    if(u>.6)T('presenta',540,1120,'italic 60px Archivo','#ddd','#000',6);
    const w=Math.max(0,(u-1.8)/.36);if(w>0){c.fillStyle=`rgba(230,230,235,${Math.min(1,w)})`;c.fillRect(0,0,W,H)}}
  c.restore();G.hudOff=false;
}
function montage(t){
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowBlur=0;G.chorus=true;G.hud=hudFor(92);G.hudOff=false;
  const u=t-93.45,k=Math.floor(u/BAR),v=u-k*BAR;
  const z=1+.022*kick(t);c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);
  if(k===0)sc.pekin.draw(8.5+v);else if(k===1)sc.japon.draw(7.2+v);else if(k===2)sc.cancha.draw(6.5+v);else{G.noLabels=true;sc.coches.draw(v);G.noLabels=false}
  c.restore();c.fillStyle='rgba(140,0,0,.10)';c.fillRect(0,0,W,H);subtitle(t);
}
function frame(t){if(t<INTRO){intro12(t);subtitle(t);return}if(t>=93.45&&t<103.45){montage(t);return}frameMain(t)}
