// ================= MOTOR 3D LOW-POLY (WebGL, sombreado plano) =================
const E3=(function(){
const cv3=document.createElement('canvas');cv3.width=1080;cv3.height=1920;
const gl=cv3.getContext('webgl',{antialias:true,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});
const NL=6;
const VS=`attribute vec3 p;attribute vec3 n;attribute vec3 col;attribute float em;attribute vec2 uv;
uniform mat4 vp;uniform vec3 cam;uniform vec3 amb;uniform vec3 sunD;uniform vec3 sunC;uniform vec3 lp[${NL}];uniform vec3 lc[${NL}];uniform float fogN,fogF;
varying vec3 vC;varying float vF;varying vec2 vUV;varying float vE;
void main(){vec3 L=amb+sunC*max(dot(n,-sunD),0.);float sh=max(-em,0.);vec3 V=normalize(cam-p);vec3 S=sunC*pow(max(dot(reflect(sunD,n),V),0.),24.);
 for(int i=0;i<${NL};i++){vec3 d=lp[i]-p;float dd=dot(d,d);vec3 l=normalize(d);float at=1./(1.+dd*.06);L+=lc[i]*max(dot(n,l),0.)*at;S+=lc[i]*at*pow(max(dot(reflect(-l,n),V),0.),24.);}
 vC=col*L+col*max(em,0.)+S*sh+vec3(.05,.06,.09)*sh*(1.-abs(n.y));vE=em;float dist=length(p-cam);vF=clamp((dist-fogN)/(fogF-fogN),0.,1.);vUV=uv;gl_Position=vp*vec4(p,1.);}`;
const FS=`precision mediump float;varying vec3 vC;varying float vF;varying vec2 vUV;varying float vE;uniform vec3 fogC;uniform sampler2D tex;uniform float useT;
void main(){vec4 t=useT>.5?texture2D(tex,vUV):vec4(1.);if(t.a<.04)discard;vec3 c=vC*t.rgb;gl_FragColor=vec4(mix(c,fogC,vF),t.a);}`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const A={},U={};['p','n','col','em','uv'].forEach(k=>A[k]=gl.getAttribLocation(pr,k));
['vp','cam','amb','sunD','sunC','fogN','fogF','fogC','tex','useT'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
U.lp=gl.getUniformLocation(pr,'lp');U.lc=gl.getUniformLocation(pr,'lc');
gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
// ---------- mallas: 12 floats por vértice (p3 n3 c3 e1 uv2)
class Mesh{constructor(){this.v=[];this.tex=null}
  tri(a,b,c,col,em,ta,tb,tc){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(const [q,t] of [[a,ta],[b,tb],[c,tc]])this.v.push(q[0],q[1],q[2],nx,ny,nz,col[0],col[1],col[2],em||0,t?t[0]:0,t?t[1]:0)}
  quad(a,b,c,d,col,em,uv){const U=uv||[[0,1],[1,1],[1,0],[0,0]];this.tri(a,b,c,col,em,U[0],U[1],U[2]);this.tri(a,c,d,col,em,U[0],U[2],U[3])}}
// pila de matrices en CPU (afín 3x4)
let M=[1,0,0,0, 0,1,0,0, 0,0,1,0];const stack=[];
const push=()=>stack.push(M.slice()),pop=()=>{M=stack.pop()};
function mul(B){const a=M,r=new Array(12);for(let i=0;i<3;i++){for(let j=0;j<3;j++)r[i*4+j]=a[i*4]*B[j]+a[i*4+1]*B[4+j]+a[i*4+2]*B[8+j];r[i*4+3]=a[i*4]*B[3]+a[i*4+1]*B[7]+a[i*4+2]*B[11]+a[i*4+3]}M=r}
const tr=(x,y,z)=>mul([1,0,0,x,0,1,0,y,0,0,1,z]);
const ry=a=>{const c=Math.cos(a),s=Math.sin(a);mul([c,0,s,0,0,1,0,0,-s,0,c,0])};
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);mul([1,0,0,0,0,c,-s,0,0,s,c,0])};
const rz=a=>{const c=Math.cos(a),s=Math.sin(a);mul([c,-s,0,0,s,c,0,0,0,0,1,0])};
const sc=(x,y,z)=>mul([x,0,0,0,0,y,0,0,0,0,z,0]);
const P=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11]];
const hex=h=>{h=h.replace('#','');return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]};
const C=c=>typeof c==='string'?hex(c):c;
// caja centrada en (x,y,z) con medidas w,h,d (y = base abajo si base)
function box(m,x,y,z,w,h,d,col,em){col=C(col);const a=w/2,b=h/2,e=d/2;
  const v=[[x-a,y-b,z-e],[x+a,y-b,z-e],[x+a,y+b,z-e],[x-a,y+b,z-e],[x-a,y-b,z+e],[x+a,y-b,z+e],[x+a,y+b,z+e],[x-a,y+b,z+e]].map(q=>P(...q));
  const f=[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]];
  for(const [i,j,k,l] of f)m.quad(v[i],v[j],v[k],v[l],col,em)}
// hexaedro libre: 8 esquinas (abajo 4, arriba 4) en coords locales
function hexa(m,pts,col,em){col=C(col);const v=pts.map(q=>P(...q));
  const f=[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]];for(const [i,j,k,l] of f)m.quad(v[i],v[j],v[k],v[l],col,em)}
function cyl(m,x,y,z,r,h,n,col,em,axis){col=C(col);push();tr(x,y,z);if(axis==='x')rz(Math.PI/2);if(axis==='z')rx(Math.PI/2);
  for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;const c0=Math.cos(a0)*r,s0=Math.sin(a0)*r,c1=Math.cos(a1)*r,s1=Math.sin(a1)*r;
    m.quad(P(c0,-h/2,s0),P(c1,-h/2,s1),P(c1,h/2,s1),P(c0,h/2,s0),col,em);
    m.tri(P(0,h/2,0),P(c0,h/2,s0),P(c1,h/2,s1),col,em);m.tri(P(0,-h/2,0),P(c1,-h/2,s1),P(c0,-h/2,s0),col,em)}pop()}
// quad texturizado vertical (cartel/graffiti), centrado
function decal(m,x,y,z,w,h,em){m.quad(P(x-w/2,y-h/2,z),P(x+w/2,y-h/2,z),P(x+w/2,y+h/2,z),P(x-w/2,y+h/2,z),[1,1,1],em,[[0,1],[1,1],[1,0],[0,0]])}
// ---------- cámara
function persp(f,asp,n,fa){const t=1/Math.tan(f/2);return [t/asp,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]}
function lookAt(e,c,u){let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]];let l=Math.hypot(...z);z=z.map(v=>v/l);
  let x=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]];l=Math.hypot(...x);x=x.map(v=>v/l);
  const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]}
function m4(a,b){const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r}
// ---------- buffers
const buf=gl.createBuffer();
function texFrom(canvas){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function drawMesh(m){if(!m.v.length)return;const a=m.arr||new Float32Array(m.v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);
  const S=48;gl.enableVertexAttribArray(A.p);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,S,0);gl.enableVertexAttribArray(A.n);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,S,12);
  gl.enableVertexAttribArray(A.col);gl.vertexAttribPointer(A.col,3,gl.FLOAT,false,S,24);gl.enableVertexAttribArray(A.em);gl.vertexAttribPointer(A.em,1,gl.FLOAT,false,S,36);
  gl.enableVertexAttribArray(A.uv);gl.vertexAttribPointer(A.uv,2,gl.FLOAT,false,S,40);
  if(m.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.tex);gl.uniform1i(U.tex,0);gl.uniform1f(U.useT,1)}else gl.uniform1f(U.useT,0);
  gl.drawArrays(gl.TRIANGLES,0,a.length/12)}
function frame(o){ // o: eye,target,fov,amb,sunD,sunC,lights[[pos,col]],fog
  gl.viewport(0,0,1080,1920);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const vp=m4(persp(o.fov||0.9,1080/1920,.1,400),lookAt(o.eye,o.target,[0,1,0]));
  gl.uniformMatrix4fv(U.vp,false,new Float32Array(vp));gl.uniform3fv(U.cam,o.eye);gl.uniform3fv(U.amb,o.amb);gl.uniform3fv(U.sunD,o.sunD);gl.uniform3fv(U.sunC,o.sunC);
  const lp=new Float32Array(NL*3),lc=new Float32Array(NL*3);(o.lights||[]).slice(0,NL).forEach(([p,c],i)=>{lp.set(p,i*3);lc.set(c,i*3)});
  gl.uniform3fv(U.lp,lp);gl.uniform3fv(U.lc,lc);gl.uniform1f(U.fogN,o.fog[0]);gl.uniform1f(U.fogF,o.fog[1]);gl.uniform3fv(U.fogC,o.fog[2]);
  return vp}
// proyectar punto 3D a pantalla (para HUD/efectos 2D)
function project(vp,p){const x=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];
  return [(x/w*.5+.5)*1080,(1-(y/w*.5+.5))*1920,w]}
function bake(m){m.arr=new Float32Array(m.v);return m}
return {cv3,gl,Mesh,box,hexa,cyl,decal,push,pop,tr,ry,rx,rz,sc,P,C,texFrom,drawMesh,frame,project,bake,
  depthWrite:b=>gl.depthMask(b)};
})();
