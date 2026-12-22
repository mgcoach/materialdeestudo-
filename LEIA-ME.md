# Biblioteca de estudos · MG Estudos

Página inicial: `index.html` (com `inicio.css` e `inicio.js`). A versão anterior ficou em `index-v2.html`.

## Como a biblioteca está montada
| Arquivo | Para que serve |
|---|---|
| `areas.js` | As 8 áreas (nome, luz, forma 3D), a capa de cada série e as regras que dizem a área e a forma de cada material pelo nome do arquivo. **Fonte única**: a página inicial e os materiais leem daqui |
| `palco.js` + `formas/` | Motor 3D e as 28 formas (anatomia real, moléculas, DNA, célula, fibra, curva normal) |
| `imersao.css` + `imersao.js` | Camada de todos os materiais: capa imersiva, folha de leitura, doca, índice, modo foco, fecho de seção, "Ligado a este assunto" |
| `mgcoach.css` + `mgcoach.js` | Componentes do miolo (blocos, tabelas, cartões) e tema claro/escuro |
| `fontes.css` + `fontes/` | Mona Sans (títulos) e Inter (texto), guardadas no site |
| `estudos.json` | Catálogo. Entrada nova na posição 0 |
| `flashcards.json` | Cartões da revisão espaçada |

## Material novo
1. Usar o molde de um material recente (`<div class="hero">` com `eyebrow`, `h1` e `lede`; depois `<main>` com `<section id>`). Não precisa montar capa: ela nasce do `hero`.
2. Colar antes de `</head>`, depois do `<style>` da página:
   `<!-- IMERSAO --><script src="areas.js"></script><link rel="stylesheet" href="imersao.css"><script src="palco.js" defer></script><script src="imersao.js" defer></script><!-- /IMERSAO -->`
3. A área e a forma 3D saem do nome do arquivo (regras em `areas.js`). Para forçar uma forma: `<html data-forma="joelho">`.
4. Entrada no `estudos.json` (posição 0) e cartões no `flashcards.json`: `"arquivo.html":[["assunto","pergunta","resposta"], …]`. O texto da pergunta é a chave do histórico: mudar a pergunta zera o cartão.
5. Série nova: capa em `capas/` e uma linha em `CAPAS`, no `areas.js`.

## Regras de cor
- A luz da área pinta capa, títulos, progresso e doca. **Não** pinta o conteúdo.
- No miolo a cor tem significado fixo: azul = veio da aula ou do post, laranja = aprofundamento, verde = prática, vermelho = cuidado.
- Leitura em fundo branco por padrão; o escuro fica no botão do topo.

## O que fica guardado no aparelho (localStorage)
`mgb-hist` (abertos e dias), `mgb-prog` (progresso por material), `mgb-sec` (Consegui / Rever depois), `mgb-srs` (revisão espaçada), `mgb-novos` (cartões novos do dia).

## Créditos
Modelos anatômicos derivados do Z-Anatomy (CC BY-SA 4.0): as formas em `formas/` seguem a mesma licença. Mona Sans e Inter: SIL Open Font License.
