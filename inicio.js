/* Biblioteca · página inicial */
(function(){
"use strict";
var $=function(i){return document.getElementById(i)},A=MG.AREAS;
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var pl=function(n,s,p){return n+' '+(n===1?s:p)};
var norm=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};

var CAPA=MG.CAPAS;
var CAPA_AV=[[/colesterol/,'colesterol-hormonios'],[/contracao|fgf21/,'bioquimica-do-exercicio'],[/torque-/,'biomecanica-1'],[/creatina|pre-treino|ciclo/,'suplementacao'],[/socorros/,'primeiros-socorros']];
var CAPA_AREA={bio:'biomecanica-articular'};
var TRILHAS=[
 {t:'Do colesterol ao anabolizante',d:'Da síntese dos hormônios aos compostos usados na prática.',a:'hor',f:['colesterol-da-digestao-aos-hormonios.html','fisiologia-3-pancreas-gonadas.html','farmacologia-hormonal-2-testosterona-dht.html','perfil-3-familia-19-nor.html']},
 {t:'Do torque ao exercício',d:'A física do movimento para escolher e ajustar exercícios.',a:'bio',f:['biomecanica1-2-torque-alavancas.html','biomecanica2-2-forca-comprimento.html','perfil-de-resistencia.html','agachamento-vs-legpress.html']},
 {t:'Energia: da célula ao treino',d:'Como o corpo produz energia e o que isso muda na prescrição.',a:'fis',f:['fisiologia-metabolica-0-1-sinalizacao.html','bioquimica-3-bioenergetica.html','bioquimica-4-fadiga.html','endurance-1-fisiologia.html']}
];
var img=function(n){return 'capas/'+n+'.jpg'};
var hist=MG.presenca(),prog=MG.ler('mgb-prog',{}),secs=MG.ler('mgb-sec',{});
var D=[],F={},porA={},series={},cartas=[];

/* ---------- palco ---------- */
var larg=matchMedia('(min-width:1000px)');
var P=Palco($('cv'),{forma:'corpo',cor:'#ff4b3a',toque:$('palco')});
function quadra(id){
  var m={hor:.6,cie:.62,neu:.62,fis:.68,tre:.84,bio:.86,nut:.8,gra:.8}[id]||.86;
  if(larg.matches)P.enquadrar(id?.14:.16,id==='tre'?-.06:0,m);
  else m>.75?P.enquadrar(0,.25,1.06):P.enquadrar(0,.32,m*1.32);
}
quadra();larg.addEventListener('change',function(){quadra(atual)});
var atual=null,H0=$('h1').textContent,F0='';
function escolhe(id,rolar){
  if(id===atual)return;atual=id;
  var a=id&&MG.porId(id);
  document.body.style.setProperty('--luz',a?a.luz:'#ff4b3a');
  P.ir(a?a.forma:'corpo',a?a.luz:'#ff4b3a');quadra(id);
  $('h1').textContent=a?a.nome:H0;
  if(a){var l=porA[id]||[],v=l.filter(function(m){return hist.open[m.arquivo]}).length;
    $('frase').innerHTML=esc(a.frase)+' <b>'+pl(l.length,'material','materiais')+(v?', '+pl(v,'já aberto','já abertos'):'')+'.</b>';
    $('ac1').textContent='Entrar na área';$('ac1').href='#area-'+id;$('ac2').textContent='Revisar esta área';$('ac2').dataset.rev=id;
    if(!cartas.some(function(c){return c.a===id})){$('ac2').hidden=true}else $('ac2').hidden=false;
  }else{$('frase').innerHTML=F0;$('ac1').textContent='Sessão de hoje';$('ac1').href='#hoje';$('ac2').textContent='Ver as séries';$('ac2').hidden=false;delete $('ac2').dataset.rev}
  document.querySelectorAll('#areas button').forEach(function(b){var on=(b.dataset.a||null)===id;b.setAttribute('aria-pressed',on);
    if(on&&rolar&&!larg.matches){var c=$('areas');c.scrollTo({left:b.offsetLeft-(c.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}});
}
$('ac2').addEventListener('click',function(e){if(this.dataset.rev){e.preventDefault();revisar(this.dataset.rev)}});
addEventListener('scroll',function(){document.body.classList.toggle('desceu',scrollY>innerHeight*.6)},{passive:true});

/* ---------- dados ---------- */
Promise.all([fetch('estudos.json').then(function(r){return r.json()}),fetch('flashcards.json').then(function(r){return r.json()}).catch(function(){return {}})]).then(function(R){
  D=R[0];
  A.forEach(function(a){porA[a.id]=[]});
  D.forEach(function(m){
    var f=m.arquivo,a=MG.area(/^nutricao-haluch/.test(f)?'haluch':f);m.a=a;F[f]=m;porA[a.id].push(m);
    m.capa=CAPA[m.serie];if(!m.capa&&!m.serie)CAPA_AV.forEach(function(r){if(!m.capa&&r[0].test(f))m.capa=r[1]});
    m.capa=m.capa||(!m.serie&&CAPA_AREA[a.id])||a.capa;m.href=m.link||f;
    if(m.serie)(series[m.serie]=series[m.serie]||[]).push(m);
  });
  Object.keys(series).forEach(function(s){series[s].sort(MG.ordem)});
  Object.keys(R[1]).forEach(function(f){var m=F[f];if(m)R[1][f].forEach(function(c){cartas.push({k:f+'|'+c[1],f:f,m:m,a:m.a.id,t:c[0],q:c[1],r:c[2]})})});
  F0='<b>'+D.length+' materiais em '+A.length+' áreas.</b> Toque numa área para o corpo mudar, ou comece pela sessão de hoje.';if(!atual)$('frase').innerHTML=F0;
  monta();
  setTimeout(function(){P.pre(A.map(function(a){return a.forma}))},1800);
}).catch(function(e){console.error(e);$('grade').innerHTML='<p class="vazio">A lista de materiais não carregou. Confira a conexão e recarregue a página.</p>'});

/* ---------- revisão espaçada ---------- */
var SRS=MG.ler('mgb-srs',{}),NOVOS=15,DIA=864e5;
function hoje0(){var d=new Date();d.setHours(0,0,0,0);return +d}
function fila(area){
  var fim=hoje0()+DIA,l=cartas.filter(function(c){return !area||c.a===area});
  var ven=l.filter(function(c){return SRS[c.k]&&SRS[c.k].v<fim}).sort(function(x,y){return SRS[x.k].v-SRS[y.k].v});
  var fd=MG.ler('mgb-novos',{}),usados=fd.d===MG.dia()?fd.n:0,q=Math.max(0,NOVOS-usados);if(area)q=Math.max(q,10);
  /* novos: prioridade aos materiais já abertos, misturando assuntos */
  var nv=l.filter(function(c){return !SRS[c.k]}),g={};nv.forEach(function(c){(g[c.f]=g[c.f]||[]).push(c)});
  var fs=Object.keys(g).sort(function(x,y){return (hist.open[y]||0)-(hist.open[x]||0)}),mix=[];
  for(var i=0;mix.length<q&&fs.length;i++){var ks=fs.slice(0,3);var f=ks[i%ks.length];mix.push(g[f].shift());if(!g[f].length)fs.splice(fs.indexOf(f),1)}
  return ven.concat(mix);
}
function prox(s,n){ /* n: 0 errei, 1 difícil, 2 acertei, 3 fácil → [dias, facilidade] */
  var i=s?s.i:0,e=s?s.e:2.4;
  if(n===0)return [0,Math.max(1.3,e-.2)];
  if(!i)return [[0,1,2,5][n],n===1?e-.1:n===3?e+.1:e];
  return [Math.max(i+1,Math.round(i*(n===1?1.25:n===2?e:e*1.35))),n===1?Math.max(1.3,e-.12):n===3?e+.12:e];
}
var quando=function(d){return d===0?'hoje':d===1?'amanhã':d<30?'em '+d+' dias':d<60?'em 1 mês':'em '+Math.round(d/30)+' meses'};
var X=$('sessao'),S=null;
function revisar(area){
  var l=fila(area);S={l:l,n:l.length,feitos:0,ok:0,err:{},area:area,vir:false};
  if(!X.open)X.showModal();l.length?carta(true):fimRev(true);
}
function carta(primeira){
  var c=S.l[0];if(!c)return fimRev();
  S.vir=false;X.style.setProperty('--c',MG.porId(c.a).luz);
  $('ses').innerHTML='<div class="al"><button type="button" data-fecha aria-label="Sair da revisão">'+XIS+'</button><div class="barra"><i style="width:'+(100*S.feitos/Math.max(1,S.feitos+S.l.length))+'%"></i></div><span>'+S.l.length+' restantes</span></div>'+
   '<button class="carta entra" id="carta" type="button" aria-label="Virar cartão"><span class="gira" style="display:block"><span class="lado"><small>'+esc(c.t||c.m.a.nome)+'</small><span class="t">'+c.q+'</span><span class="di">Responda em voz alta antes de virar.</span></span><span class="lado vs"><small>'+esc(sem(c.q))+'</small><span class="t">'+c.r+'</span><small>'+esc(curto(c.m))+'</small></span></span></button>'+
   '<div class="notas" id="notas"><button class="ver" type="button" data-v>Ver resposta</button></div>';
  $('carta').onclick=vira;$('notas').onclick=function(e){var b=e.target.closest('button');if(!b)return;if('v' in b.dataset)vira();else nota(+b.dataset.n)};
  if(primeira)$('carta').focus({preventScroll:true});
}
function sem(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent}
function curto(m){return m.titulo.split(/:\s/)[0]===m.titulo?m.titulo:m.titulo.split(/:\s/)[0]+': '+m.titulo.split(/:\s/)[1]}
function vira(){
  $('carta').classList.toggle('vira');if(S.vir)return;S.vir=true;var s=SRS[S.l[0].k];
  $('notas').innerHTML=['Errei','Difícil','Acertei','Fácil'].map(function(t,n){return '<button type="button" data-n="'+n+'">'+t+'<small>'+quando(prox(s,n)[0])+'</small></button>'}).join('');
}
function nota(n){
  var c=S.l.shift(),s=SRS[c.k],p=prox(s,n);
  if(!s){var fd=MG.ler('mgb-novos',{});if(fd.d!==MG.dia())fd={d:MG.dia(),n:0};fd.n++;MG.gravar('mgb-novos',fd)}
  SRS[c.k]={i:p[0],e:+p[1].toFixed(2),v:hoje0()+p[0]*DIA,x:((s&&s.x)||0)+(n===0?1:0)};MG.gravar('mgb-srs',SRS);
  if(n===0){S.err[c.f]=(S.err[c.f]||0)+1;S.l.splice(Math.min(4,S.l.length),0,c)}else{S.feitos++;if(!S.err['k'+c.k])S.ok++}
  if(n===0)S.err['k'+c.k]=1;
  carta();
}
function fimRev(nada){
  var fs=Object.keys(S.err).filter(function(k){return F[k]}).sort(function(a,b){return S.err[b]-S.err[a]});
  $('ses').innerHTML='<div class="al"><button type="button" data-fecha aria-label="Fechar">'+XIS+'</button></div><div class="fimr"><h2>'+(nada?'Tudo em dia':S.ok+' de '+S.feitos+' de primeira')+'</h2><p>'+
   (nada?'Nenhum cartão vencendo agora'+(S.area?' nesta área':'')+'. Eles voltam sozinhos no dia certo.':fs.length?'O que mais travou foi <b>'+esc(curto(F[fs[0]]))+'</b>. Vale reler antes da próxima revisão.':'Nenhum erro. Os cartões voltam cada vez mais espaçados.')+'</p><div class="acoes">'+
   (fs.length?'<a class="bt cheio" href="'+esc(F[fs[0]].href)+'">Reler o material</a>':'')+'<button class="bt vidro" type="button" data-fecha>Voltar à biblioteca</button></div></div>';
  grade();
}
X.addEventListener('close',function(){grade()});
X.addEventListener('keydown',function(e){
  if(!S||!$('carta'))return;
  if(e.key===' '||e.key==='Enter'){if(e.target.closest('[data-fecha]'))return;e.preventDefault();if(!S.vir)vira()}
  else if(S.vir&&/^[1-4]$/.test(e.key))nota(+e.key-1);
});
$('abreRev').addEventListener('click',function(){revisar()});
var XIS='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/* ---------- montagem ---------- */
function abertos(){return Object.keys(hist.open).filter(function(f){return F[f]}).sort(function(a,b){return hist.open[b]-hist.open[a]})}
function grade(){
  var q=fila(),c=q[0],ab=abertos(),m=F[ab.filter(function(f){return !prog[f]||prog[f].p<1})[0]]||D[0],pr=prog[m.arquivo],ini=!hist.open[m.arquivo];
  $('nRev').textContent=q.length||'';
  /* próximo: a parte seguinte da série em leitura, ou o passo da trilha */
  var px=null,s=m.serie&&series[m.serie];if(s){var ix=s.indexOf(m);px=s.slice(ix+1).filter(function(x){return !hist.open[x.arquivo]})[0]}
  if(!px)TRILHAS.some(function(t){return t.f.some(function(f){if(F[f]&&!hist.open[f]){px=F[f];return true}})});
  var dias=[],h=new Date();for(var i=27;i>=0;i--){var d=new Date(h);d.setDate(d.getDate()-i);dias.push(hist.days.indexOf(MG.dia(d))>=0)}
  var seq=0;for(i=27;i>=0&&dias[i];i--)seq++;
  var ver=[];Object.keys(secs).forEach(function(f){if(F[f])Object.keys(secs[f]).forEach(function(id){var x=secs[f][id];if(x&&x.r)ver.push({m:F[f],id:id,t:x.t,q:x.q})})});ver.sort(function(a,b){return a.q-b.q});
  var g='';
  g+='<div class="pc rev" style="--c:'+(c?MG.porId(c.a).luz:'#ff4b3a')+'"><h3>Revisão</h3>'+(c?'<p class="perg">'+c.q+'</p><p class="de">'+esc(c.m.titulo.split(/:\s/)[0])+'</p><div class="pe"><button class="bt cheio" type="button" id="irRev">Responder</button><span>'+pl(q.length,'cartão','cartões')+' hoje</span></div>':'<p class="perg">Tudo revisado por hoje.</p><p class="de">Os cartões voltam sozinhos no dia certo.</p><div class="pe"><button class="bt vidro" type="button" id="irArea">Revisar uma área mesmo assim</button></div>')+'</div>';
  g+='<a class="pc cont" href="'+esc(m.href)+(pr&&pr.s&&pr.p<1?'#'+pr.s:'')+'" style="--c:'+m.a.luz+';background-image:url('+img(m.capa)+')"><h3>'+(ini?'Comece por aqui':'Continue')+'</h3><p class="nome">'+esc(m.titulo)+'</p><p class="onde">'+(pr&&pr.t?'Parou em: '+esc(pr.t):ini?'O material mais novo da biblioteca':'Aberto recentemente')+'</p>'+(pr?'<div class="barra"><i style="width:'+Math.round(pr.p*100)+'%"></i></div>':'')+'</a>';
  g+=px?'<a class="pc cont prox" href="'+esc(px.href)+'" style="--c:'+px.a.luz+';background-image:url('+img(px.capa)+')"><h3>Depois</h3><p class="nome">'+esc(px.titulo)+'</p><p class="onde">'+esc(px.serie||px.a.nome)+'</p></a>':'';
  g+='<div class="pc const"><h3>Constância</h3><p class="num">'+seq+' <small>'+(seq===1?'dia seguido':'dias seguidos')+'</small></p><div class="dias" role="img" aria-label="Dias de estudo nas últimas 4 semanas: '+dias.filter(Boolean).length+'">'+dias.map(function(o,i){return '<i class="'+(o?'on':'')+(i===27?' hj':'')+'"></i>'}).join('')+'</div></div>';
  g+='<div class="pc verd"><h3>Para rever</h3>'+(ver.length?'<ul class="lst">'+ver.slice(0,4).map(function(v){return '<li style="--c:'+v.m.a.luz+'"><a href="'+esc(v.m.href+'#'+v.id)+'">'+esc(v.t)+'<small>'+esc(v.m.titulo.split(/:\s/)[0])+'</small></a></li>'}).join('')+'</ul>':'<p class="vazio">No fim de cada seção de um material, toque em “Rever depois”. Ela aparece aqui.</p>')+'</div>';
  $('grade').innerHTML=g;
  var b=$('irRev');if(b)b.onclick=function(){revisar()};b=$('irArea');if(b)b.onclick=porArea;
}
function porArea(){
  S=null;X.style.setProperty('--c','#ff4b3a');
  $('ses').innerHTML='<div class="al"><button type="button" data-fecha aria-label="Fechar">'+XIS+'</button></div><div class="escolhe"><h2>Qual área?</h2><ul>'+A.map(function(a){var n=cartas.filter(function(c){return c.a===a.id}).length;return n?'<li style="--k:'+a.luz+'"><button type="button" data-ra="'+a.id+'"><i></i>'+esc(a.nome)+'<span>'+pl(n,'cartão','cartões')+'</span></button></li>':''}).join('')+'</ul></div>';
  if(!X.open)X.showModal();
}
X.addEventListener('click',function(e){var b=e.target.closest('[data-ra]');if(b)revisar(b.dataset.ra)});
function linha(m){return '<a class="ln" href="'+esc(m.href)+'" style="--c:'+m.a.luz+'"><img src="'+img(m.capa)+'" alt="" loading="lazy" width="44" height="58"><b>'+esc(m.titulo)+'</b><small><i></i>'+esc(m.serie||m.a.nome)+(hist.open[m.arquivo]?', aberto':'')+'</small></a>'}
function monta(){
  $('areas').innerHTML='<button type="button" data-a="" aria-pressed="true" style="--c:#fff"><i></i>Corpo inteiro</button>'+A.map(function(a){return '<button type="button" data-a="'+a.id+'" aria-pressed="false" style="--c:'+a.luz+'"><i></i>'+esc(a.nome)+'<small>'+porA[a.id].length+'</small></button>'}).join('');
  $('areas').addEventListener('click',function(e){var b=e.target.closest('button');if(b)escolhe(b.dataset.a||null,true)});
  grade();
  /* estantes */
  var novas={};D.slice(0,6).forEach(function(m){if(m.serie)novas[m.serie]=1});
  $('estantes').innerHTML=A.map(function(a){
    var ss=Object.keys(series).filter(function(s){return series[s][0].a===a}),av=porA[a.id].filter(function(m){return !m.serie}),v=porA[a.id].filter(function(m){return hist.open[m.arquivo]}).length;
    var h=ss.map(function(s){var l=series[s],o=l.filter(function(m){return hist.open[m.arquivo]}).length;return cartaz('s',s,l[0].capa,s.replace(/ \((CBMF|Livro|Graduação)\)/,''),pl(l.length,'parte','partes'),o/l.length,novas[s])});
    if(av.length)h.push(cartaz('v',a.id,av[0].capa,ss.length?'Outros materiais':'Materiais',pl(av.length,'material','materiais'),av.filter(function(m){return hist.open[m.arquivo]}).length/av.length));
    return '<div class="estante" id="area-'+a.id+'" style="--c:'+a.luz+'"><div class="faixa"><header><h3><i></i>'+esc(a.nome)+'</h3><span>'+(v?v+' de '+porA[a.id].length+' abertos':pl(porA[a.id].length,'material','materiais'))+'</span></header></div><div class="trilho">'+h.join('')+'</div></div>'}).join('');
  $('estantes').addEventListener('click',function(e){var c=e.target.closest('.cartaz');if(!c)return;
    if(c.dataset.s!=null)gaveta(c.dataset.s,series[c.dataset.s]);else{var a=MG.porId(c.dataset.v);gaveta(a.nome,porA[a.id].filter(function(m){return !m.serie}))}});
  if(matchMedia('(hover:hover)').matches)$('estantes').addEventListener('pointermove',function(e){var c=e.target.closest('.cartaz');if(tilt&&tilt!==c){tilt.removeAttribute('style')}tilt=c;if(!c)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.cssText='--ry:'+((x-.5)*12).toFixed(1)+'deg;--rx:'+((.5-y)*9).toFixed(1)+'deg;--mx:'+(x*100).toFixed(0)+'%;--my:'+(y*100).toFixed(0)+'%'});
  /* trilhas */
  $('trs').innerHTML=TRILHAS.map(function(t){var l=t.f.map(function(f){return F[f]}).filter(Boolean),ag=-1;l.some(function(m,i){if(!hist.open[m.arquivo]){ag=i;return true}});
    return '<div class="tr" style="--c:'+MG.porId(t.a).luz+'"><h3>'+esc(t.t)+'</h3><p>'+esc(t.d)+'</p><ol>'+l.map(function(m,i){return '<li class="'+(hist.open[m.arquivo]?'feito':i===ag?'agora':'')+'"><a href="'+esc(m.href)+'">'+esc(m.titulo)+'</a></li>'}).join('')+'</ol></div>'}).join('');
  /* lista completa */
  var fil='',tudo=false;
  $('filtros').innerHTML='<button type="button" data-a="" aria-pressed="true">Todas</button>'+A.map(function(a){return '<button type="button" data-a="'+a.id+'" aria-pressed="false">'+esc(a.nome)+'</button>'}).join('');
  function lista(){var l=fil?porA[fil]:D;$('linhas').innerHTML=(tudo?l:l.slice(0,12)).map(linha).join('');$('mais').hidden=tudo||l.length<=12;$('mais').style.display=$('mais').hidden?'none':'';$('mais').textContent='Mostrar os '+l.length+' materiais'}
  $('filtros').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;fil=b.dataset.a;tudo=false;this.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});lista()});
  $('mais').addEventListener('click',function(){tudo=true;lista()});lista();
  if(location.hash.length>1){var el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView({behavior:'instant'})}
}
var tilt=null;
function cartaz(tp,id,capa,nome,sub,p,novo){return '<button type="button" class="cartaz" data-'+tp+'="'+esc(id)+'"><img src="'+img(capa)+'" alt="" loading="lazy">'+(novo?'<span class="novo">Novo</span>':'')+'<span><b>'+esc(nome)+'</b><small>'+sub+'</small></span>'+(p?'<em style="width:'+Math.round(p*100)+'%"></em>':'')+'</button>'}
function gaveta(t,l){
  var g=$('gav');g.style.setProperty('--c',l[0].a.luz);
  g.innerHTML='<button class="fecha" type="button" data-fecha aria-label="Fechar">'+XIS+'</button><div class="alto" style="background-image:url('+img(l[0].capa)+')"><div><h2 id="gTit">'+esc(t)+'</h2><p>'+pl(l.length,'material','materiais')+' em '+esc(l[0].a.nome)+'</p></div></div>'+
   l.map(function(m,i){var p=prog[m.arquivo];return '<a class="ep" href="'+esc(m.href)+'"><span class="k">'+(i+1)+'</span><b>'+esc(m.titulo)+'</b><p>'+esc(m.resumo)+'</p>'+(p?'<span class="barra"><i style="width:'+Math.round(p.p*100)+'%"></i></span>':'')+'</a>'}).join('');
  g.showModal();g.scrollTop=0;
}
/* ---------- busca ---------- */
function busca(){
  var w=norm($('q').value.trim()).split(/\s+/).filter(Boolean),l=!w.length?abertos().map(function(f){return F[f]}).concat(D).filter(function(m,i,a){return a.indexOf(m)===i}).slice(0,8):
   D.map(function(m){var t=norm(m.titulo),s=norm(m.serie),r=norm(m.resumo),n=0;return w.every(function(x){var k=t.indexOf(x)>=0?6:s.indexOf(x)>=0?3:r.indexOf(x)>=0?1:0;n+=k;return k})?[n,m]:null}).filter(Boolean).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]});
  $('rs').innerHTML=l.length?l.slice(0,60).map(linha).join(''):'<p class="vazio">Nada com esse termo. Tente uma palavra só, como “glúteo” ou “insulina”.</p>';$('rs').scrollTop=0;
}
$('abreBusca').addEventListener('click',function(){$('busca').showModal();busca();$('q').focus()});
$('q').addEventListener('input',busca);
document.addEventListener('keydown',function(e){if(e.key==='/'&&!document.querySelector('dialog[open]')){e.preventDefault();$('abreBusca').click()}});
document.querySelectorAll('dialog').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-fecha]'))d.close()})});
/* voltou de um material pelo botão do navegador: atualiza */
addEventListener('pageshow',function(e){if(e.persisted){hist=MG.presenca();prog=MG.ler('mgb-prog',{});secs=MG.ler('mgb-sec',{});if(D.length)grade()}});
})();
