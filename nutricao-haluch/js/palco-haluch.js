(function(){
var c=document.querySelector('.cover');if(c&&window.Palco){var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');c.insertBefore(cv,c.firstChild);
 var p=Palco(cv,{forma:'glicose',cor:'#5fd69a',toque:c}),m=matchMedia('(min-width:1000px)'),q=function(){m.matches?p.enquadrar(.42,.05,.62):p.enquadrar(0,.5,.78)};q();m.addEventListener('change',q)}
function abre(){var n=/^#parte-(\d+)$/.exec(location.hash);if(!n)return;var h=MG.presenca();h.open['nutricao-haluch/index.html'+location.hash]=Date.now();MG.gravar('mgb-hist',h)}
abre();addEventListener('hashchange',abre);
})();
