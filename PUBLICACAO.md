# Publicar o site em jptecnologia.com.br (Vercel + Registro.br)

O site não tem build: a Vercel só publica a pasta `site/` como está. Os cabeçalhos de segurança e de cache
ficam em `site/vercel.json` e são aplicados automaticamente.

> Os valores de DNS abaixo (IP e CNAME) são os que a Vercel costuma mostrar. **Use sempre os que aparecerem
> no painel do seu projeto** (Settings → Domains): a Vercel pode indicar valores próprios para o projeto.

---

## 1. Colocar o código no GitHub (recomendado)

Com o repositório no GitHub, cada `git push` publica o site sozinho.

1. Crie um repositório **vazio** no GitHub (ex.: `jptecnologia-site`), sem README.
2. Na pasta `jptecnologia-site`:
   ```
   git add .
   git commit -m "Site do Toolkit Técnico"
   git remote add origin git@github.com:SEU_USUARIO/jptecnologia-site.git
   git push -u origin main
   ```

## 2. Publicar na Vercel

> **Atenção:** o Root Directory precisa ser `site`. Com `.` (padrão), a Vercel publica a raiz do repositório,
> onde não há `index.html`, e todas as páginas dão 404. Para corrigir depois: **Settings → Build and Deployment →
> Root Directory** → `site` → *Save* e, em **Deployments**, *Redeploy* no último deploy.

### Opção A: pelo painel (com GitHub)

1. Entre em https://vercel.com (pode usar a conta do GitHub) → **Add New… → Project**.
2. Escolha o repositório `jptecnologia-site` → **Import**.
3. Na configuração do projeto:
   - **Framework Preset:** `Other`
   - **Root Directory:** `site` (clique em *Edit* e escolha a pasta `site`)
   - **Build Command:** deixe vazio (ou ative *Override* e deixe em branco)
   - **Output Directory:** deixe vazio (a própria pasta `site`)
   - **Install Command:** deixe vazio
4. Clique em **Deploy**. Em alguns segundos a Vercel mostra um endereço provisório
   (ex.: `jptecnologia-site.vercel.app`). Abra e confira o site.

### Opção B: pela linha de comando (sem GitHub)

A Vercel CLI já está instalada neste computador.

```
cd jptecnologia-site\site
vercel login
vercel          (primeira vez: cria o projeto; responda as perguntas, sem build)
vercel --prod   (publica em produção)
```

Rodando dentro de `site/`, a pasta publicada já é a certa e o `vercel.json` é aplicado.

## 3. Adicionar o domínio na Vercel

1. No projeto da Vercel: **Settings → Domains**.
2. Adicione **`jptecnologia.com.br`** → **Add**.
3. Adicione também **`www.jptecnologia.com.br`**. Quando a Vercel perguntar, escolha
   **Redirect to `jptecnologia.com.br`** (redirecionamento permanente, 308).
   - Se não perguntar: clique em *Edit* no `www.jptecnologia.com.br` → *Redirect to* → `jptecnologia.com.br` →
     *Permanent (308)* → *Save*.
4. A Vercel vai mostrar os dois domínios como **Invalid Configuration** e listar os registros DNS que
   faltam. Anote os valores e siga para o passo 4.

## 4. Configurar o DNS

> **Situação atual do domínio (conferida em 07/11/2026):** o `jptecnologia.com.br` **não** usa os servidores DNS
> do Registro.br. Ele usa `dns1` a `dns4.jptecnologia.com.br`, da hospedagem atual, e o e-mail está nessa
> hospedagem (registros MX `mx-vip-01` e `mx-vip-02.uni5.net`). Hoje o domínio responde "Acesso negado" (Apache)
> e o `www` aponta para uma CDN (`azion.tcdn.com.br`).
>
> Por isso, **crie os registros no painel DNS da hospedagem atual (Uni5)**, e não no Registro.br. Se trocar os
> servidores DNS para os do Registro.br, a zona atual deixa de valer: o e-mail para de funcionar até você recriar
> os registros MX (e TXT/SPF) lá.

Os passos abaixo valem para o painel de DNS onde a zona estiver (hospedagem atual ou Registro.br):

1. Entre em https://registro.br → **Painel** → clique no domínio **jptecnologia.com.br**.
2. Em **DNS**, confira se o domínio usa os **servidores DNS do Registro.br** (modo "Utilizar os servidores do
   Registro.br"). Se estiver usando servidores de outra empresa, crie os registros lá, ou troque para os do
   Registro.br.
3. Clique em **Editar zona** (ou *Configurar zona DNS*) e crie:

   | Tipo  | Nome (entrada) | Valor (dados)                                   |
   |-------|----------------|-------------------------------------------------|
   | A     | *(vazio)*      | `76.76.21.21` *(ou o IP que a Vercel mostrar)*  |
   | CNAME | `www`          | `cname.vercel-dns.com` *(ou o que a Vercel mostrar)* |

   - O campo de nome vazio corresponde ao domínio principal (`jptecnologia.com.br`).
   - Se já existirem registros `A` ou `CNAME` antigos para o domínio principal ou para `www`
     (de outra hospedagem), **apague-os**: dois registros para o mesmo nome causam erro.
   - **Não apague** registros `MX`, `TXT` ou outros de e-mail, se você usa e-mail com esse domínio.
4. Salve (**Salvar alterações**). A propagação no Registro.br costuma levar de alguns minutos a algumas horas
   (pode chegar a 48 h).

## 5. HTTPS e redirecionamento (automáticos)

- Quando o DNS propagar, a Vercel mostra os dois domínios como **Valid Configuration** e emite o certificado
  HTTPS (Let's Encrypt) sozinha, sem custo. Não há nada para instalar.
- Todo acesso por `http://` é levado para `https://` pela Vercel, e o `www` é levado para
  `https://jptecnologia.com.br` (308), como configurado no passo 3.
- O `vercel.json` também envia `Strict-Transport-Security`, para o navegador sempre usar HTTPS depois da primeira
  visita.

## 6. Conferir depois de publicar

1. Abra `http://www.jptecnologia.com.br` → deve terminar em `https://jptecnologia.com.br/`, com o cadeado.
2. Abra `https://jptecnologia.com.br/qualquer-coisa` → deve mostrar a página 404 do site.
3. Cabeçalhos de segurança: https://securityheaders.com/?q=jptecnologia.com.br (nota esperada: A).
4. Compartilhamento: cole o endereço em https://www.opengraph.xyz para ver a prévia (imagem e título).
5. Dados estruturados: https://search.google.com/test/rich-results com `https://jptecnologia.com.br/`.
6. Google Search Console (https://search.google.com/search-console): adicione a propriedade
   `jptecnologia.com.br` (tipo *Domínio*, verificação por registro `TXT` no Registro.br) e envie o sitemap
   `https://jptecnologia.com.br/sitemap.xml`.
7. Lighthouse no Chrome (F12 → Lighthouse) no endereço final.

## Atualizar o site depois

- Com GitHub: edite, `git commit` e `git push`. A Vercel publica sozinha.
- Sem GitHub: rode `vercel --prod` dentro de `site/`.
- Lembre de aumentar o `?v=` de CSS/JS (e renomear imagens trocadas) por causa do cache de 1 ano (ver README).
