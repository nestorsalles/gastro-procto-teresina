# Gastro & Procto – Dr. Wladimir Burlamaqui

Site: https://gastroeprocto.com.br. É editado pela Central de Sites (https://panelsite.onpublimarketing.com.br) e pelo agente de IA, pela API.

## Como funciona
- `data.json`: todo o conteúdo editável.
- `template.html`: o layout, com campos `{{...}}`. É o HTML original convertido.
- `render.src.js`: o gerador da página. O `build.js` junta este arquivo com o template e grava `assets/render.js`, que o painel usa.
- `site.schema.json`: o formulário do painel.
- `.github/workflows/gerar-paginas.yml`: quando o conteúdo muda, gera o `index.html` e salva no repositório. A Hostinger publica pelo Git.

## Rodar localmente
```
node build.js
```

Desenvolvido por [Onpubli Marketing e Publicidade](https://onpublimarketing.com.br).
