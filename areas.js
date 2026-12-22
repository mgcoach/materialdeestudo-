/* Biblioteca · áreas, luzes e formas 3D.
   Fonte única: a página inicial e todos os materiais leem daqui.
   Carregue no <head>, sem defer: ele pinta a luz da área antes de a página aparecer. */
(function(){
var AREAS=[
 {id:'fis',nome:'Fisiologia',luz:'#ff4b3a',tinta:'#c9291a',forma:'coracao',capa:'fisiologia-endocrina',frase:'Como o corpo se mantém, produz energia e responde ao treino.'},
 {id:'bio',nome:'Biomecânica e anatomia',luz:'#7db8ff',tinta:'#1f5fbf',forma:'esqueleto',capa:'biomecanica-1',frase:'Ossos, articulações, alavancas e o que cada posição muda.'},
 {id:'tre',nome:'Treino e hipertrofia',luz:'#ff9d42',tinta:'#a85200',forma:'torso',capa:'treino-hipertrofia',frase:'Exercício por exercício, volume, falha e o que os estudos mostram.'},
 {id:'hor',nome:'Hormônios e farmacologia',luz:'#ab90ff',tinta:'#6240cf',forma:'testosterona',capa:'farmacologia-hormonal',frase:'Da molécula ao receptor, com exames, efeitos e riscos.'},
 {id:'nut',nome:'Nutrição e suplementação',luz:'#5fd69a',tinta:'#127545',forma:'digestorio',capa:'nutricao-haluch',frase:'O caminho do nutriente e o que funciona fora do rótulo.'},
 {id:'neu',nome:'Neurociência',luz:'#f3cf62',tinta:'#836000',forma:'cerebro',capa:'nootropicos',frase:'Sinapse, atenção, memória e as substâncias que mexem nelas.'},
 {id:'gra',nome:'Graduação',luz:'#ff8abd',tinta:'#b42c72',forma:'visceras',capa:'tutorias-graduacao',frase:'Tutorias, histologia, bancada e provas da faculdade.'},
 {id:'cie',nome:'Ciência e método',luz:'#5fd5e4',tinta:'#0a6c7c',forma:'curva',capa:'metodologia-cientifica',frase:'Como ler um estudo e saber o quanto confiar nele.'}
];
/* [padrão no nome do arquivo, área] — a primeira regra que casar vale */
var R_AREA=[
 [/^artigos-|^gluteos-/,'tre'],
 [/^farmacologia-hormonal|^perfil-\d|^kaminski|^colesterol|^testosterona|^interacoes-hormonais/,'hor'],
 [/^livro-fem|haluch|nutricao-do-atleta|^creatina|^pre-treinos|^ciclo-de-carbo/,'nut'],
 [/^nootropicos/,'neu'],[/^metodologia/,'cie'],
 [/^tutoria|^atlas|^histologia|socorros|fut7|^prova-pratica/,'gra'],
 [/^biomecanica|^anatomia|^postural|^hall|^neumann|^torque|joelho|coluna|dor-lombar|^pullover|vasto|perfil-de-resistencia/,'bio'],
 [/^fisiologia|^bioquimica|^guyton|^powers|^lehninger|^endurance|^contracao|^fgf21|^leitura-de-exames|^posts-destrinchados/,'fis'],
 [/./,'tre']
];
/* [padrão no nome do arquivo, forma 3D da capa] */
var R_FORMA=[
 [/tutoria-01/,'cranio'],[/tutoria-02|tutoria-07|respiratorio/,'pulmoes'],[/tutoria-03/,'braco'],[/tutoria-04/,'membros'],[/tutoria-05|cardio|coracao/,'coracao'],[/tutoria-06/,'vasos'],[/tutoria.*(9|10)|digestorio|anatomia-8/,'digestorio'],
 [/anatomia-1/,'corpo'],[/anatomia-2/,'torso'],[/anatomia-3|postural-1|biomecanica1-1|^hall/,'esqueleto'],[/anatomia-[56]|guyton-2/,'nervos'],
 [/postural-2|calcanhar/,'pe'],[/postural-4|coluna-vertebral|lombar/,'coluna'],[/postural-5|^neumann/,'ombro'],[/postural-7|guyton-1/,'corpo'],
 [/triceps|biceps|biomecanica2-3/,'braco'],[/pullover|biomecanica2-5|peak-week|consolidacao|individualidade/,'torso'],
 [/gluteo|sumo|pelvica|postural-6/,'gluteos'],[/joelho|anatomia-4|biomecanica1-2|perfil-de-resistencia|workshop-biomecanica/,'joelho'],
 [/agachamento|leg-?press|vasto|posterior|stiff|terra|afundo|biomecanica2|biomecanica1-4/,'coxa'],[/fut7/,'membros'],
 [/teacrina|pre-treinos/,'cafeina'],[/creatina/,'creatina'],[/colesterol/,'colesterol'],
 [/artigos-8|farmacologia|^perfil-\d|kaminski|testosterona|hormonais|fisiologia-[123]-/,'testosterona'],
 [/fgf21|genetica|epigen|metabolica/,'dna'],[/lehninger|bioquimica-1|epitel|imune/,'celula'],
 [/endurance|exames|bioquimica-4/,'vasos'],[/socorros/,'coracao'],
 [/fat-loading|carbo|haluch|nutri|livro-fem|bioquimica-3|regulacao/,'glicose'],
 [/nootrop/,'cerebro'],[/metodologia/,'curva'],
 [/contracao|hipertrofia|forca|artigos|volume|bioquimica|powers|biomecanica1/,'fibra']
];
/* capa de cada série (nome igual ao do estudos.json); sem entrada aqui, usa a capa da área */
var CAPAS={'Farmacologia Hormonal':'farmacologia-hormonal','Perfis dos Compostos':'perfis-dos-compostos','Jornada Kaminski':'jornada-kaminski','Fisiologia Endócrina (CBMF)':'fisiologia-endocrina','Bioquímica do Exercício (CBMF)':'bioquimica-do-exercicio','Fisiologia Metabólica':'fisiologia-metabolica','Bioquímica (Lehninger)':'bioquimica-lehninger','Fisiologia (Guyton)':'fisiologia-guyton','Fisiologia do Exercício (Powers)':'fisiologia-do-exercicio-powers','Endurance (CBMF)':'endurance','Biomecânica 1 (CBMF)':'biomecanica-1','Biomecânica 2 (CBMF)':'biomecanica-2','Anatomia (CBMF)':'anatomia','Avaliação Postural (CBMF)':'avaliacao-postural','Biomecânica (Hall)':'biomecanica-hall','Cinesiologia (Neumann)':'cinesiologia-neumann','Artigos Comentados':'artigos-comentados','Glúteos':'gluteos','Biomecânica e Dieta Feminina (Livro)':'biomecanica-e-dieta-feminina','Nutrição Haluch':'nutricao-haluch','Tutoria (Graduação)':'tutorias-graduacao','Neurociência':'nootropicos','Metodologia Científica (CBMF)':'metodologia-cientifica','Posts Destrinchados':'posts-destrinchados'};
function casa(l,f){for(var i=0;i<l.length;i++)if(l[i][0].test(f))return l[i][1];return null}
var MG=window.MG={AREAS:AREAS,CAPAS:CAPAS,
 porId:function(id){for(var i=0;i<AREAS.length;i++)if(AREAS[i].id===id)return AREAS[i];return AREAS[0]},
 area:function(f){return MG.porId(casa(R_AREA,f.toLowerCase()))},
 forma:function(f){return casa(R_FORMA,f.toLowerCase())||MG.area(f).forma}};
/* ordem das partes de uma série: pelo número no nome do arquivo */
MG.ordem=function(x,y){return x.arquivo.localeCompare(y.arquivo,'pt',{numeric:true})};
/* guarda e lê do aparelho sem quebrar em aba anônima */
MG.ler=function(k,p){try{return JSON.parse(localStorage.getItem(k))||p}catch(e){return p}};
MG.gravar=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
MG.dia=function(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
MG.presenca=function(){var h=MG.ler('mgb-hist',{});h.open=h.open||{};h.days=h.days||[];var t=MG.dia();if(h.days.indexOf(t)<0){h.days.push(t);h.days=h.days.slice(-120)}MG.gravar('mgb-hist',h);return h};
/* nome do material na página atual */
var p=decodeURIComponent(location.pathname),m=p.match(/nutricao-haluch\/.*$/);
MG.raiz=/nutricao-haluch\/partes\//.test(p)?'../../':/nutricao-haluch\//.test(p)?'../':'';
MG.arquivo=document.documentElement.getAttribute('data-arquivo')||(m?m[0]:p.split('/').pop());
if(MG.raiz)window.PALCO_BASE=MG.raiz+'formas/';
MG.pinta=function(a){var s=document.documentElement;s.setAttribute('data-area',a.id);s.style.setProperty('--luz',a.luz);s.style.setProperty('--tinta-area',a.tinta)};
if(/\.html$/.test(MG.arquivo)&&!/^index/.test(MG.arquivo)){MG.aqui=MG.area(m?'haluch':MG.arquivo);MG.pinta(MG.aqui)}
})();
