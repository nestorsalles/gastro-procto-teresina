// Gastro & Procto · build (padrão Central de Sites)
// 1) junta render.src.js + template.html em assets/render.js (usado pelo painel)
// 2) gera index.html, robots.txt e sitemap.xml a partir do data.json
// Uso: node build.js
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');

const engine = read('render.src.js').replace('__TEMPLATE__', () => JSON.stringify(read('template.html')));
fs.writeFileSync(path.join(dir, 'assets', 'render.js'), '/* GERADO por build.js a partir de render.src.js + template.html — não edite à mão */\n' + engine);

delete require.cache[require.resolve('./assets/render.js')];
const R = require('./assets/render.js');
const data = JSON.parse(read('data.json'));
fs.writeFileSync(path.join(dir, 'index.html'), R.renderIndex(data));
fs.writeFileSync(path.join(dir, 'robots.txt'), R.renderRobots(data));
fs.writeFileSync(path.join(dir, 'sitemap.xml'), R.renderSitemap(data));
console.log('OK: assets/render.js, index.html, robots.txt e sitemap.xml gerados.');
