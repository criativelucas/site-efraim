# Efraim Gomes · Site de Fotografia

Site institucional/portfólio para o fotógrafo **Efraim Gomes**
([@efraimgomesfotografias](https://www.instagram.com/efraimgomesfotografias/)).

Estilo minimalista e moderno (inspiração Apple), com **galeria em masonry**,
**parallax**, **efeitos de hover**, **scroll infinito** e **lightbox**.
Site 100% estático — sem build, sem dependências. Funciona abrindo o `index.html`.

## Estrutura

```
Site Efraim/
├── index.html              # A página (uma única página, com seções)
├── assets/
│   ├── css/style.css       # Todo o estilo
│   ├── js/main.js          # Galeria, parallax, scroll infinito, lightbox
│   └── img/
│       ├── portrait/efraim.png     # Foto da seção "Sobre"
│       └── gallery/                # As 17 fotos da galeria
└── Fotos/                  # Fotos originais (não usadas pelo site)
```

## Como ver no computador

Abra o `index.html` com dois cliques **ou**, para tudo funcionar 100%
(fontes, imagens webp), rode um servidor local dentro da pasta:

```bash
cd "Site Efraim"
python3 -m http.server 8000
# depois abra http://localhost:8000 no navegador
```

## O que personalizar

1. **WhatsApp** — em `index.html`, procure por `href="https://wa.me/55"`
   (botão na seção Contato) e troque por `https://wa.me/55SEUNUMERO`
   (ex.: `https://wa.me/5581999998888`).
2. **Instagram** — já está correto (`@efraimgomesfotografias`). Se mudar o
   perfil, atualize os links `instagram.com/...` no `index.html`.
3. **Textos** — bio, título e frases estão no `index.html` (seções `sobre`,
   `hero`, `manifesto`, `contato`). Fique à vontade para ajustar.
4. **Foto de destaque (capa)** — no `index.html`, na seção `hero`, o
   `background-image` aponta para `gallery/gestante-03.jpg`. Troque pelo arquivo
   que preferir.

## Como adicionar / trocar fotos da galeria

1. Coloque a imagem em `assets/img/gallery/`.
2. Abra `assets/js/main.js` e adicione uma linha na lista `GALLERY`, informando
   caminho, categoria e as dimensões reais (largura/altura) da foto:

   ```js
   { src: 'assets/img/gallery/minha-foto.jpg', cat: 'Gestante', w: 1440, h: 1800 },
   ```

   As dimensões evitam "saltos" no carregamento. No macOS, para descobrir:
   `sips -g pixelWidth -g pixelHeight minha-foto.jpg`

Como o scroll é infinito, as fotos se repetem (embaralhadas) conforme rola —
quanto mais fotos você adicionar, mais rica fica a galeria.

## Publicar (deploy)

Por ser estático, sobe em qualquer serviço gratuito: **Netlify**, **Vercel**,
**GitHub Pages** ou **Cloudflare Pages**. Basta arrastar a pasta (Netlify Drop)
ou conectar um repositório. Nenhuma configuração extra é necessária.

## Acessibilidade e desempenho

- Respeita `prefers-reduced-motion` (desliga animações/parallax para quem prefere).
- Imagens com `loading="lazy"` e dimensões definidas (menos travamentos).
- Textos com contraste reforçado sobre as fotos.
