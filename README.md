# Site — Toolkit Técnico (JP Tecnologia)

Site estático de divulgação do app **Toolkit Técnico**, publicado em https://jptecnologia.com.br.
HTML5 + CSS puro + JavaScript mínimo. Sem frameworks, sem bibliotecas e sem build: a pasta `site/` é publicada como está.

## Estrutura

```
site/
  index.html            página única (âncoras: #recursos, #como-funciona, #planos, #duvidas)
  termos.html           termos de uso (rascunho, [TEXTO A DEFINIR])
  privacidade.html      política de privacidade (rascunho LGPD, [TEXTO A DEFINIR])
  404.html              página de erro
  css/styles.css        estilos
  js/main.js            configuração de preços/links, ano do rodapé e menu móvel
  assets/               logo, ícones e imagens
```

## Trocar preços, quantidades e links

Edite **só** o objeto `CONFIG` no topo de `site/js/main.js`. O HTML também traz os valores escritos
(para o site funcionar sem JavaScript e para os buscadores): ao definir os preços finais, atualize também
os mesmos valores no `index.html` (procure por `data-config=`).

Os planos com preço numérico também entram nos dados estruturados (JSON-LD) pelo `main.js`. Para os
buscadores que não executam JavaScript, copie as mesmas ofertas para o bloco `<script type="application/ld+json">`
do `index.html` (hoje só o teste grátis, R$ 0, está lá, porque os outros preços ainda são `[00]`).

## Imagens

- `assets/app-preview.webp` (1600 × 1000) e `assets/app-preview-800.webp` (800 × 500), proporção 16:10:
  **provisórias**. Troque as duas por um print real do app, em WebP, nos mesmos tamanhos.
- `assets/jp-icon.ico`, `jp-icon-256.png`, `jp-icon-1024.png`, `jp-icon-72.webp`, `jp-icon-48.webp`,
  `favicon-32.png`, `apple-touch-icon.png` (180, fundo sólido): provisórios, gerados a partir do logotipo do app.
- `assets/og-image.png` (1200 × 630): imagem de compartilhamento (logo + "Toolkit Técnico").

## Desempenho

- A fonte Inter (Google Fonts) carrega sem bloquear a renderização: o link começa com `media="print"` e o
  `main.js` o ativa. Sem JavaScript, o `<noscript>` carrega a fonte e o `css/nojs.css` (menu sempre aberto).
- A fonte de reserva "Inter Fallback" tem as métricas da Inter, para a troca de fonte não deslocar o layout.
- A Inter vem como fonte variável (`wght@400..700`): um único arquivo para todos os pesos, o que evita várias
  trocas de fonte (e recálculos de layout) durante a abertura. Use pesos entre 400 e 700.
- Animações: só `transform` e `opacity`, com IntersectionObserver no `main.js`; tudo desligado com
  `prefers-reduced-motion: reduce`. Sem JavaScript, nada fica escondido.

## Cache e versões de arquivos

O `site/vercel.json` manda o navegador guardar `css/`, `js/` e `assets/` por **1 ano** (`immutable`).
Por isso, ao alterar um desses arquivos, troque o endereço dele, senão quem já visitou o site continua vendo o antigo:

- CSS e JS: aumente a versão nos 4 HTML (`styles.css?v=1` → `?v=2`, o mesmo para `nojs.css` e `main.js`).
- Imagens: use um nome novo (ex.: `app-preview-2.webp`) ou acrescente `?v=2` no `src`/`srcset`.

O HTML não tem cache longo: as páginas atualizam assim que o deploy termina.

## Segurança (cabeçalhos em `site/vercel.json`)

- `Content-Security-Policy`: só scripts, estilos e imagens do próprio site; estilos de `fonts.googleapis.com` e
  fontes de `fonts.gstatic.com`; sem frames, sem plugins. Por isso não use `style=""`, `onclick=""` nem `<script>` com
  código dentro do HTML (o JSON-LD é permitido porque não é executado). Se incluir um serviço externo (análise de
  visitas, chat, vídeo), acrescente o domínio dele na diretiva correspondente.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `Permissions-Policy` (sem câmera, microfone ou localização) e `Strict-Transport-Security` (HTTPS por 2 anos).

## Publicar

Veja o passo a passo completo em [PUBLICACAO.md](PUBLICACAO.md).

## Ver localmente

Sem instalar nada (só precisa do Node.js):

- **Dois cliques em `abrir-site-local.bat`**: abre o navegador em http://localhost:8080 e liga o servidor
  (feche a janela preta para desligar); ou
- no terminal, na pasta do projeto: `node servidor-local.mjs` (porta diferente: `node servidor-local.mjs site 3000`).

O `servidor-local.mjs` aplica os mesmos cabeçalhos de segurança do `site/vercel.json` (CSP etc.) e a compressão,
como na hospedagem, mas **sem** o cache de 1 ano: as edições aparecem ao recarregar a página (F5).

Abrir o `index.html` direto do disco (duplo clique) também funciona, mas a página 404 e os cabeçalhos
de segurança só existem com o servidor.
