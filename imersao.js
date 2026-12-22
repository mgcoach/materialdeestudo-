/* Biblioteca · leitura imersiva (todos os materiais)
   Capa 3D, doca com índice e progresso, modo foco, fecho de seção e materiais ligados. */
(function(){
"use strict";
var de=document.documentElement,b=document.body,A=MG.aqui||MG.AREAS[0],arq=MG.arquivo;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var hist=MG.presenca();hist.open[arq]=Date.now();MG.gravar('mgb-hist',hist);
var prog=MG.ler('mgb-prog',{}),secs=MG.ler('mgb-sec',{}),eu=prog[arq]||{p:0,v:{}},minhas=secs[arq]||{};eu.v=eu.v||{};

/* ---------- capa ---------- */
var capa=document.querySelector('.capa,.hero:not(.propria)'),main=document.querySelector('main'),P=null;
var S=main?[].slice.call(main.querySelectorAll(':scope>section[id]')):[];
if(!S.length)S=[].slice.call(document.querySelectorAll('section[id]')).filter(function(s){return !s.parentElement.closest('section[id]')&&!(capa&&(capa===s||capa.contains(s)))});
function nome(s){var h=s.querySelector('h2');if(!h)return s.id;var c=h.cloneNode(true);c.querySelectorAll('.num,.n,.sec-num,button').forEach(function(x){x.remove()});return c.textContent.replace(/\s+/g,' ').trim()}
var N=S.map(nome),iAtual=0;
S.forEach(function(s,i){s.classList.add('mgs');var n=s.querySelector(':scope>.sec-num');if(n&&/^\s*\d+\s*[—–-]/.test(n.textContent))n.textContent=(i+1)+' de '+S.length});
/* emoji no rótulo já faz o papel do marcador */
document.querySelectorAll('.callout .tag,.aula .tag').forEach(function(t){if(/^\s*\p{Extended_Pictographic}/u.test(t.textContent))t.classList.add('com-emoji')});
document.querySelectorAll('.table-wrap').forEach(function(t){if(t.scrollWidth>t.clientWidth+4)t.classList.add('larga')});
/* o que não é seção sai de cena no modo foco */
if(S.length)(function(){var p=S[0].parentElement,fica=/^(SCRIPT|STYLE|LINK|DIALOG)$/;while(p){[].forEach.call(p.children,function(x){if(fica.test(x.tagName)||x.classList.contains('mgs')||x.querySelector('.mgs')||getComputedStyle(x).position==='fixed')return;x.classList.add('fora')});if(p===b)break;p=p.parentElement}})();
if(capa&&window.Palco){
  var cv=el('canvas','p3d');cv.setAttribute('aria-hidden','true');capa.insertBefore(cv,capa.firstChild);
  var f=de.getAttribute('data-forma')||MG.forma(arq),largo=matchMedia('(min-width:1000px)');
  var larga=/testosterona|colesterol|cafeina|creatina|glicose|cerebro|coracao|pulmoes|curva|pe|ombro/.test(f);
  P=Palco(cv,{forma:f,cor:A.luz,toque:capa});
  var q=function(){largo.matches?P.enquadrar(.42,.02,larga?.6:.8):P.enquadrar(0,.38,larga?.84:.8)};q();largo.addEventListener('change',q);
}
if(capa){
  var lede=capa.querySelector('.lede,.lead');if(lede)lede.addEventListener('click',function(e){if(!e.target.closest('a')){this.classList.toggle('tudo');mede()}});
  if(S.length>1){
    var onde=eu.s&&eu.p<1&&S.findIndex(function(s){return s.id===eu.s})||0,ac=el('div','capa-acoes');
    ac.innerHTML='<button type="button">'+(onde>0?'Continuar: '+esc(N[onde]):'Começar a ler')+'</button><button type="button">Modo foco</button><span>'+S.length+' seções</span>';
    ac.children[0].onclick=function(){vai(onde>0?onde:0)};ac.children[1].onclick=function(){foco(true,onde>0?onde:0)};
    capa.appendChild(ac);
  }
  var mede=function(){capa.style.setProperty('--capa-topo',Math.min(0,innerHeight-capa.offsetHeight)+'px')};mede();addEventListener('resize',mede);if(document.fonts)document.fonts.ready.then(mede);
}

/* ---------- topo ---------- */
var tb=document.querySelector('header.topbar'),bl=document.querySelector('.backlink');if(tb)tb.appendChild(el('i','lido'));
if(bl)bl.innerHTML='Biblioteca';

/* ---------- doca ---------- */
var nav=document.getElementById('tocNav'),btn=document.getElementById('tocBtn');
if(S.length>1){
  if(!nav){nav=el('nav','');nav.id='tocNav';nav.setAttribute('aria-label','Índice');nav.innerHTML=S.map(function(s,i){return '<a href="#'+s.id+'">'+esc(N[i])+'</a>'}).join('');b.appendChild(nav)}
  if(nav.closest('header'))b.appendChild(nav); /* fora do topo: a gaveta usa a tela toda */
  nav.classList.add('gaveta');
  var veu=el('div','veu');b.appendChild(veu);
  var d=el('div','doca','<button class="pas" type="button" aria-label="Seção anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ix" type="button" aria-label="Abrir índice" aria-expanded="false"><i class="anel" style="font-style:normal"></i><span></span></button><button class="fo" type="button">Foco</button><button class="pas" type="button" aria-label="Próxima seção"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>');
  d.setAttribute('role','toolbar');d.setAttribute('aria-label','Leitura');b.appendChild(d);
  var ix=d.querySelector('.ix'),fo=d.querySelector('.fo'),ps=d.querySelectorAll('.pas');
  var abre=function(v){b.classList.toggle('toc-open',v);ix.setAttribute('aria-expanded',v);if(btn)btn.setAttribute('aria-expanded',v);MG.gravar('mgcoach-toc','closed');if(v){var a=nav.querySelector('.aqui');if(a)a.scrollIntoView({block:'center'})}};
  abre(false);
  ix.onclick=function(){abre(!b.classList.contains('toc-open'))};veu.onclick=function(){abre(false)};
  nav.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';if(h.charAt(0)!=='#')return;e.preventDefault();e.stopImmediatePropagation();abre(false);
    var i=S.findIndex(function(s){return s.id===decodeURIComponent(h.slice(1))});if(i>=0)vai(i);else{var x=document.getElementById(h.slice(1));if(x){if(b.classList.contains('foco'))foco(false);x.scrollIntoView({behavior:'instant'})}}},true);
  fo.onclick=function(){foco(!b.classList.contains('foco'))};
  ps[0].onclick=function(){passa(-1)};ps[1].onclick=function(){passa(1)};
  addEventListener('keydown',function(e){
    if(e.key==='Escape'){if(b.classList.contains('toc-open'))abre(false);else if(b.classList.contains('foco'))foco(false)}
    if(b.classList.contains('foco')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){if(e.key==='ArrowRight')passa(1);if(e.key==='ArrowLeft')passa(-1)}
  });
}
function vai(i){
  if(b.classList.contains('foco'))return mostra(i,i>=iAtual?1:-1);
  var y=S[i].getBoundingClientRect().top+scrollY-(tb?56:document.querySelector('.folha .bar')?60:20);
  scrollTo({top:y,behavior:Math.abs(y-scrollY)<innerHeight*1.6&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
  try{history.replaceState(null,'','#'+S[i].id)}catch(e){}
}
function mostra(i,dir){
  i=Math.max(0,Math.min(S.length-1,i));S.forEach(function(s,k){s.classList.toggle('atual',k===i);s.classList.remove('vem','volta')});
  if(dir)S[i].classList.add(dir>0?'vem':'volta');iAtual=i;scrollTo({top:0,behavior:'instant'});dispatchEvent(new Event('resize'));marca(true);
}
function passa(n){if(n>0)eu.v[S[iAtual].id]=1;var i=iAtual+n;if(i<0||i>=S.length)return;mostra(i,n)}
function foco(v,i){
  if(i==null)i=iAtual;b.classList.toggle('foco',v);fo.textContent=v?'Sair':'Foco';if(P&&P.pausa)P.pausa(v);
  if(v)mostra(i,1);else{S.forEach(function(s){s.classList.remove('atual','vem','volta')});dispatchEvent(new Event('resize'));scrollTo({top:S[i].getBoundingClientRect().top+scrollY-56,behavior:'instant'});marca(true)}
}

/* ---------- progresso ---------- */
var tG=0,pend=false,mexeu=false;
function marca(ja){
  pend=false;var foc=b.classList.contains('foco'),leu=scrollY>innerHeight*.72||!capa;
  b.classList.toggle('leu',leu||foc);if(P&&P.pausa&&!foc)P.pausa(capa&&scrollY>capa.offsetHeight);
  if(S.length<2)return;
  if(!foc){var y=innerHeight*.42,k=0;S.forEach(function(s,i){var r=s.getBoundingClientRect();if(r.top<=y)k=i;if((mexeu||ja)&&r.bottom<innerHeight&&r.height>0&&leu)eu.v[s.id]=1});iAtual=k}
  var v=S.filter(function(s){return eu.v[s.id]}).length;eu.p=v/S.length;
  de.style.setProperty('--lido',eu.p.toFixed(3));
  ix.querySelector('.anel').textContent=iAtual+1;ix.querySelector('span').textContent=N[iAtual];
  ps[0].disabled=iAtual===0;ps[1].disabled=iAtual===S.length-1;
  nav.querySelectorAll('a').forEach(function(a){var id=(a.getAttribute('href')||'').slice(1),m=minhas[id];a.classList.toggle('visto',!!eu.v[id]);a.classList.toggle('rever',!!(m&&m.r));a.classList.toggle('aqui',S[iAtual]&&S[iAtual].id===id)});
  if(leu||foc){eu.s=S[iAtual].id;eu.t=N[iAtual];eu.q=Date.now();clearTimeout(tG);tG=setTimeout(function(){prog=MG.ler('mgb-prog',{});prog[arq]=eu;MG.gravar('mgb-prog',prog)},400)}
}
addEventListener('scroll',function(){mexeu=true;if(!pend){pend=true;requestAnimationFrame(function(){marca()})}},{passive:true});

/* ---------- fecho de seção ---------- */
var semFecho=/flash|teste|quiz|glossario|refer|fonte|memoria|simulado|revisao|perguntas/;
S.forEach(function(s,i){
  if(S.length<3||semFecho.test(s.id))return;
  var f=el('div','fecho','<p>Sem olhar: qual é a ideia principal desta parte?</p><div><button class="f-ok" type="button">Consegui</button><button class="f-rv" type="button">Rever depois</button></div>'),bs=f.querySelectorAll('button');
  function pinta(){var m=minhas[s.id];bs[0].setAttribute('aria-pressed',!!(m&&!m.r));bs[1].setAttribute('aria-pressed',!!(m&&m.r))}
  bs.forEach(function(x,k){x.onclick=function(){var m=minhas[s.id];if(m&&!!m.r===!!k)delete minhas[s.id];else minhas[s.id]={r:k,t:N[i],q:Date.now()};eu.v[s.id]=1;secs=MG.ler('mgb-sec',{});secs[arq]=minhas;MG.gravar('mgb-sec',secs);pinta();marca(true)}});
  pinta();s.appendChild(f);
});

/* ---------- ligados ao assunto ---------- */
var casa=main||document.querySelector('.folha>.wrap')||document.querySelector('.folha');
if(casa&&capa)fetch(MG.raiz+'estudos.json').then(function(r){return r.json()}).then(function(D){
  var m=D.filter(function(x){return x.arquivo===arq})[0];if(!m)return;
  var para=/^(para|como|mais|entre|sobre|porque|quando|onde|cada|parte|serie|material|estudo|estudos|treino|corpo|usar|esta|esse|essa|pela|pelo|numa|aula|livro|ponto|questoes|flashcards|teste|comentadas)$/;
  var W=function(x){var o={};(x.titulo+' '+x.titulo+' '+x.resumo).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(w.length>3&&!para.test(w))o[w]=1});return o};
  var df={},L=D.map(function(x){var w=W(x);for(var k in w)df[k]=(df[k]||0)+1;return w}),eu0=L[D.indexOf(m)];
  var ser=D.filter(function(x){return m.serie&&x.serie===m.serie}).sort(MG.ordem),nx=ser[ser.indexOf(m)+1];
  var r=D.map(function(x,i){if(x===m||x===nx||(m.serie&&x.serie===m.serie))return null;var n=0;for(var k in eu0)if(L[i][k])n+=Math.log(D.length/df[k]);return [n/Math.sqrt(Object.keys(L[i]).length+8),x]}).filter(Boolean).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]});
  var l=(nx?[nx]:[]).concat(r).slice(0,3),x=el('section','ligados','<h2>'+'Ligado a este assunto</h2><div>'+l.map(function(y){var a=MG.area(/^nutricao-haluch/.test(y.arquivo)?'haluch':y.arquivo);return '<a href="'+MG.raiz+esc(y.arquivo)+'" style="background-image:url('+MG.raiz+'capas/'+(CAPAS[y.serie]||a.capa)+'.jpg)"><span><small>'+(y===nx?'Próxima parte':esc(y.serie||a.nome))+'</small><b>'+esc(y.titulo)+'</b></span></a>'}).join('')+'</div>');
  casa.appendChild(x);
}).catch(function(){});
var CAPAS=MG.CAPAS||{};
marca();
if(location.hash){var h=S.findIndex(function(s){return '#'+s.id===decodeURIComponent(location.hash)});if(h>=0)setTimeout(function(){vai(h)},60)}
})();
