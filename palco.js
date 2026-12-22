/* Biblioteca · palco 3D
   Desenha nuvens de pontos (anatomia real, moléculas, células) que se transformam uma na outra.
   Uso: var p = Palco(canvas, {forma:'coracao', cor:'#ff4b3a'}); p.ir('cerebro', '#f5cf5b');
   Modelos anatômicos: Z-Anatomy (CC BY-SA 4.0). Sem dependências. */
(function(){
"use strict";
var VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pA;layout(location=1) in vec3 nA;layout(location=2) in float wA;
layout(location=3) in vec3 pB;layout(location=4) in vec3 nB;layout(location=5) in float wB;
layout(location=6) in vec4 rnd;
uniform float mixv,time,scale,dpr,glow,scatter;uniform vec2 offs,asp;uniform mat3 rot;
uniform vec3 cA,cB;
out vec3 vC;out float vA;
void main(){
  float d=rnd.x*.45+(.5-.5*pB.y)*.12;
  float m=smoothstep(0.,1.,clamp((mixv-d*.75)/(1.-.57*.75),0.,1.));
  float arc=sin(m*3.14159);
  vec3 p=mix(pA,pB,m)*1.25;
  vec3 dir=normalize(rnd.yzw-.5);
  p+=dir*arc*(.16+.5*rnd.x*rnd.x);
  p.xz+=vec2(sin(p.y*3.+time),cos(p.y*3.+time))*arc*.12;
  p+=dir*scatter*(.3+2.4*rnd.x);
  p*=1.+.006*sin(time*1.1+p.y*2.);
  vec3 n=normalize(mix(nA,nB,step(.5,m))+1e-4);
  float w=mix(wA,wB,step(.5,m))*255.;
  float g=step(127.5,w);float ao=(w-128.*g)/127.;
  p=rot*p;n=rot*n;
  float persp=3.6/(3.6-p.z);
  vec2 q=p.xy*persp*scale;
  gl_Position=vec4(q/asp+offs,-p.z*.25,1.);
  float key=max(dot(n,normalize(vec3(-.45,.75,.55))),0.);
  float rim=pow(1.-abs(n.z),2.4);
  float front=smoothstep(-.25,.25,n.z);
  float lit=(.10+1.05*key)*(.2+.8*ao)+rim*.62*(.4+.6*ao);
  vec3 cor=mix(cA,cB,m);
  vec3 branco=vec3(.93,.94,.97);
  vec3 base=mix(branco,cor,mix(.16,.86,g));
  base=mix(base,cor,rim*.55);
  float tw=.85+.15*sin(time*2.+rnd.y*40.);
  vC=base*lit*tw;
  vA=mix(.10,1.,front)*(1.-.55*arc)*(1.-min(scatter,1.)*.75);
  float s=(1.15+1.05*rnd.z)*persp*dpr*scale*1.55;
  if(glow>.5){s*=9.;vA*=.035*step(.80,rnd.w);vC=cor*lit;}
  gl_PointSize=max(s,1.);
}`,FS=`#version 300 es
precision highp float;in vec3 vC;in float vA;out vec4 o;uniform float glow;
void main(){vec2 c=gl_PointCoord-.5;float r=dot(c,c)*4.;if(r>1.)discard;
 float a=glow>.5?pow(1.-r,2.):1.-smoothstep(.55,1.,r);o=vec4(vC*a*vA,0.);}`,
BV=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.999,1.);}`,
BF=`#version 300 es
precision highp float;out vec4 o;uniform vec2 res,offs;uniform vec3 cor;uniform float time,forca;uniform vec3 fundo;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 u=(gl_FragCoord.xy/res)*2.-1.;vec2 a=u-offs;a.x*=res.x/res.y;
  float d=length(a*vec2(.85,.72));
  float halo=exp(-d*d*1.9)*.24;
  float fx=exp(-pow(a.x*1.25+(a.y-1.2)*.22,2.)*3.2)*smoothstep(-1.1,1.3,a.y)*.13;
  float chao=exp(-pow((a.y+1.02)*6.,2.))*exp(-a.x*a.x*1.4)*.42;
  float v=halo+fx+chao;
  vec3 c=fundo+cor*v*forca*.62;
  c+=(h(gl_FragCoord.xy+fract(time))-.5)/170.;
  o=vec4(c,1.);
}`;
function hex(c){c=c.replace('#','');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)/255})}
var cache={},BASE=(window.PALCO_BASE||'formas/');
function carrega(n){
  if(!cache[n])cache[n]=fetch(BASE+n+'.bin').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).catch(function(e){delete cache[n];throw e});
  return cache[n];
}
window.Palco=function(cv,op){
  op=op||{};
  var gl=null;try{gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}
  if(!gl){cv.classList.add('sem-3d');return {ir:function(){},enquadrar:function(){},ok:false,pre:function(){}}}
  var calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function prog(v,f){var p=gl.createProgram();[[35633,v],[35632,f]].forEach(function(s){var x=gl.createShader(s[0]);gl.shaderSource(x,s[1]);gl.compileShader(x);if(!gl.getShaderParameter(x,35713))console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)});gl.linkProgram(p);
    var u={},n=gl.getProgramParameter(p,35718);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return {p:p,u:u}}
  var P=prog(VS,FS),B=prog(BV,BF),N=20000;
  var vao=gl.createVertexArray(),bA=gl.createBuffer(),bB=gl.createBuffer(),bR=gl.createBuffer(),vazio=gl.createVertexArray();
  gl.bindVertexArray(vao);
  function liga(b,l){gl.bindBuffer(34962,b);gl.vertexAttribPointer(l,3,5122,true,10,0);gl.vertexAttribPointer(l+1,3,5120,true,10,6);gl.vertexAttribPointer(l+2,1,5121,true,10,9);for(var i=0;i<3;i++)gl.enableVertexAttribArray(l+i)}
  var zero=new ArrayBuffer(N*10);
  [bA,bB].forEach(function(b){gl.bindBuffer(34962,b);gl.bufferData(34962,zero,35048)});
  liga(bA,0);liga(bB,3);
  var r=new Float32Array(N*4),s=9;for(var i=0;i<r.length;i++){s=(s*16807)%2147483647;r[i]=s/2147483647}
  gl.bindBuffer(34962,bR);gl.bufferData(34962,r,35044);gl.vertexAttribPointer(6,4,5126,false,0,0);gl.enableVertexAttribArray(6);
  gl.bindVertexArray(null);
  var E={mix:1,cA:hex(op.cor||'#ff4b3a'),cB:hex(op.cor||'#ff4b3a'),cor:hex(op.cor||'#ff4b3a'),atual:null,alvo:null,yaw:op.yaw||0,pitch:0,vy:0,dx:0,scatter:op.entrada===false||calma?0:1,
    offs:[op.x||0,op.y||0],esc:op.escala||.8,offT:[op.x||0,op.y||0],escT:op.escala||.8,fundo:hex(op.fundo||'#050406')},
    t0=performance.now(),ult=t0,raf=0,vis=true,pronto=false,W=0,H=0,dpr=1,dur=op.dur||1500,ini=0,arr=null;
  function tam(){var b=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,b.width>1100?1.5:2);var w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));if(w!==W||h!==H){W=cv.width=w;H=cv.height=h}}
  function quadro(agora){
    raf=0;if(!vis)return;
    var dt=Math.min((agora-ult)/1000,.05);ult=agora;var T=(agora-t0)/1000;tam();
    if(E.mix<1)E.mix=calma?1:Math.min(1,(agora-ini)/dur);
    E.scatter+=(0-E.scatter)*(1-Math.exp(-dt*2.6))*(pronto?1:0);if(E.scatter<.002)E.scatter=0;
    for(var i=0;i<3;i++)E.cor[i]+=(E.cB[i]-E.cor[i])*(1-Math.exp(-dt*3));
    var k=calma?1:1-Math.exp(-dt*4);E.offs[0]+=(E.offT[0]-E.offs[0])*k;E.offs[1]+=(E.offT[1]-E.offs[1])*k;E.esc+=(E.escT-E.esc)*k;
    if(!arr){E.yaw+=E.vy*dt;E.vy*=Math.exp(-dt*2.2)}
    var bal=calma?0:Math.sin(T*.32)*.42,y=E.yaw+bal+E.dx,c=Math.cos(y),n=Math.sin(y),p=E.pitch+.05,cp=Math.cos(p),sp=Math.sin(p);
    gl.viewport(0,0,W,H);gl.disable(2929);gl.disable(3042);
    gl.useProgram(B.p);gl.bindVertexArray(vazio);
    gl.uniform2f(B.u.res,W,H);gl.uniform2f(B.u.offs,E.offs[0],E.offs[1]);gl.uniform3fv(B.u.cor,E.cor);gl.uniform1f(B.u.time,T%10);gl.uniform1f(B.u.forca,op.forca||1);gl.uniform3fv(B.u.fundo,E.fundo);
    gl.drawArrays(4,0,3);
    if(pronto){
      gl.useProgram(P.p);gl.bindVertexArray(vao);gl.enable(3042);gl.blendFunc(1,1);
      var m=Math.min(W/H,1),u=P.u;
      gl.uniform1f(u.mixv,E.mix);gl.uniform1f(u.time,T);gl.uniform1f(u.scale,E.esc*(W/H<1?W/H*1.28:1));gl.uniform1f(u.dpr,dpr*Math.min(1.25,Math.max(.8,H/dpr/800)));gl.uniform1f(u.scatter,E.scatter);
      gl.uniform2f(u.offs,E.offs[0],E.offs[1]);gl.uniform2f(u.asp,W/H,1);
      gl.uniformMatrix3fv(u.rot,false,[c,sp*n,-cp*n,0,cp,sp,n,-sp*c,cp*c]);
      gl.uniform3fv(u.cA,E.cA);gl.uniform3fv(u.cB,E.cB);
      gl.uniform1f(u.glow,1);gl.drawArrays(0,0,N);
      gl.uniform1f(u.glow,0);gl.drawArrays(0,0,N);
    }
    if(!calma||E.mix<1||Math.abs(E.vy)>.01||arr||!pronto)pede();
  }
  function pede(){if(!raf&&vis)raf=requestAnimationFrame(quadro)}
  function troca(buf,cor,n){
    if(E.alvo&&E.dados){gl.bindBuffer(34962,bA);gl.bufferData(34962,E.dados,35048);E.cA=E.cB}
    else{gl.bindBuffer(34962,bA);gl.bufferData(34962,buf,35048);E.cA=hex(cor)}
    gl.bindBuffer(34962,bB);gl.bufferData(34962,buf,35048);
    E.mix=pronto?0:1;ini=performance.now();E.dados=buf;E.alvo=n;E.cB=hex(cor);pronto=true;cv.dataset.forma=n;pede();
  }
  var ped=0;
  var api={ok:true,
    ir:function(n,cor){var id=++ped;return carrega(n).then(function(b){if(id===ped)troca(b,cor||op.cor||'#ff4b3a',n)}).catch(function(){})},
    pre:function(l){l.forEach(function(n){carrega(n).catch(function(){})})},
    enquadrar:function(x,y,e){E.offT=[x,y];E.escT=e;pede()},
    girar:function(a){E.yaw=a;pede()},
    pronto:function(){return pronto&&E.mix>=1&&E.scatter<.02}};
  // arrastar para girar (na horizontal; a rolagem vertical continua livre)
  var el=op.toque||cv;el.style.touchAction='pan-y';
  el.addEventListener('pointerdown',function(e){if(e.target.closest('a,button,input'))return;arr={x:e.clientX,y:e.clientY,t:performance.now()};E.vy=0});
  addEventListener('pointermove',function(e){if(!arr)return;var d=(e.clientX-arr.x)*.009,t=performance.now();E.yaw+=d;E.vy=d/Math.max(.008,(t-arr.t)/1000)*.6;if(e.pointerType==='mouse')E.pitch=Math.max(-.6,Math.min(.6,E.pitch+(e.clientY-arr.y)*.004));arr={x:e.clientX,y:e.clientY,t:t};pede()});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){arr=null})});
  new IntersectionObserver(function(l){vis=l[0].isIntersecting&&!document.hidden;ult=performance.now();pede()}).observe(cv);
  document.addEventListener('visibilitychange',function(){vis=!document.hidden;ult=performance.now();pede()});
  addEventListener('resize',pede);
  api.pausa=function(v){var n=!v&&!document.hidden;if(n!==vis){vis=n;ult=performance.now();pede()}};
  if(op.forma)api.ir(op.forma,op.cor);
  pede();return api;
};
})();
