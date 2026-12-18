/*
 * Gastro & Procto · gerador da página (padrão Central de Sites)
 * O build.js junta este arquivo com template.html e grava assets/render.js.
 * Usado pelo build (Node), pelo GitHub Actions e pelo painel (navegador).
 *
 * Sintaxe do template.html:
 *   {{caminho}}          texto (com escape HTML)
 *   {{{caminho}}}        HTML sem escape
 *   {{#each lista}}…{{/each}}   repete; dentro: {{campo}}, {{@n}} (1, 2, 3…), {{@index}} (0, 1, 2…)
 *   {{#if caminho}}…{{else}}…{{/if}}
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SiteRender = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TEMPLATE = __TEMPLATE__;

  // ---------- motor de template ----------
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function parseWithElse(tpl) {
    var re = /\{\{\{\s*([^}]+?)\s*\}\}\}|\{\{\s*([^}]+?)\s*\}\}/g, rootNode = { kids: [] }, stack = [rootNode], last = 0, m;
    var push = function (x) { var t = stack[stack.length - 1]; (t.inElse ? t.alt : t.kids).push(x); };
    while ((m = re.exec(tpl))) {
      if (m.index > last) push({ t: 'txt', v: tpl.slice(last, m.index) });
      last = re.lastIndex;
      if (m[1]) { push({ t: 'raw', v: m[1] }); continue; }
      var tag = m[2];
      if (/^#each\s+/.test(tag)) { var n = { t: 'each', v: tag.slice(5).trim(), kids: [] }; push(n); stack.push(n); }
      else if (/^#if\s+/.test(tag)) { var n2 = { t: 'if', v: tag.slice(3).trim(), kids: [], alt: [] }; push(n2); stack.push(n2); }
      else if (tag === 'else') stack[stack.length - 1].inElse = true;
      else if (tag === '/each' || tag === '/if') stack.pop();
      else push({ t: 'var', v: tag });
    }
    if (last < tpl.length) push({ t: 'txt', v: tpl.slice(last) });
    return rootNode;
  }
  function lookup(path, scopes) {
    if (path === '.') return scopes[0].item;
    if (path === '@n') return scopes[0].index + 1;
    if (path === '@index') return scopes[0].index;
    var keys = path.split('.');
    for (var i = 0; i < scopes.length; i++) {
      var base = scopes[i].item;
      if (base != null && typeof base === 'object' && keys[0] in base) {
        return keys.reduce(function (a, k) { return a == null ? undefined : a[k]; }, base);
      }
    }
    return undefined;
  }
  function run(nodes, scopes) {
    var out = '';
    nodes.forEach(function (n) {
      if (n.t === 'txt') out += n.v;
      else if (n.t === 'var') { var v = lookup(n.v, scopes); out += esc(v); }
      else if (n.t === 'raw') { var r = lookup(n.v, scopes); out += r == null ? '' : String(r); }
      else if (n.t === 'each') {
        var list = lookup(n.v, scopes);
        (Array.isArray(list) ? list : []).forEach(function (item, i) { out += run(n.kids, [{ item: item, index: i }].concat(scopes)); });
      } else if (n.t === 'if') {
        var c = lookup(n.v, scopes);
        out += run((Array.isArray(c) ? c.length : c) ? n.kids : n.alt, scopes);
      }
    });
    return out;
  }
  var TREE = null;
  function render(tpl, data) { if (!TREE) TREE = parseWithElse(tpl); return run(TREE.kids, [{ item: data, index: 0 }]); }

  // ---------- ícones ----------
  var P = function (d) { return '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">\n' + d.map(function (x) { return '                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="' + x + '"/>'; }).join('\n') + '\n                </svg>'; };
  var ICON_PATHS = {
    shield: ['M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'],
    building: ['M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'],
    book: ['M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'],
    chart: ['M13 7h8m0 0v8m0-8l-7.5 7.5-4-4L3 19'],
    globe: ['M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9'],
    document: ['M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z'],
    video: ['M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 00-2 2z'],
    flask: ['M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 9.172V5L8 4z'],
    heart: ['M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'],
    eye: ['M15 12a3 3 0 11-6 0 3 3 0 016 0z', 'M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542 7-4.477 0-8.268-2.943-9.542-7z'],
    newspaper: ['M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2-2v3a2 2 0 00-2-2V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2z'],
    star: ['M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'],
    clock: ['M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z']
  };
  var ICON_NAMES = Object.keys(ICON_PATHS);
  function icon(name) { return P(ICON_PATHS[name] || ICON_PATHS.star); }
  var STAR = '<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>';

  // ---------- horários ----------
  var DAY_NAMES = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  var SCHEMA_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function fmt(t) { var p = String(t || '00:00').split(':'); return p[0] + 'h' + (p[1] && p[1] !== '00' ? p[1] : ''); }
  function sig(d) { return !d || !d.open ? 'x' : [d.from, d.to, d.breakOn ? d.breakFrom + d.breakTo : ''].join('|'); }
  function groups(days) {
    var out = [], i = 0;
    while (i < 7) { var j = i; while (j + 1 < 7 && sig(days[j + 1]) === sig(days[i])) j++; out.push({ a: i, b: j, day: days[i] }); i = j + 1; }
    return out;
  }
  function label(g) { return g.a === g.b ? DAY_NAMES[g.a] : g.b === g.a + 1 ? DAY_NAMES[g.a] + ' e ' + DAY_NAMES[g.b].toLowerCase() : DAY_NAMES[g.a] + ' a ' + DAY_NAMES[g.b].toLowerCase(); }
  function value(d) {
    if (!d || !d.open) return 'Fechado';
    return d.breakOn ? 'das ' + fmt(d.from) + ' às ' + fmt(d.breakFrom) + ' e das ' + fmt(d.breakTo) + ' às ' + fmt(d.to) : 'das ' + fmt(d.from) + ' às ' + fmt(d.to);
  }
  // usado pelo painel (prévia do editor de horários)
  function scheduleLines(d) { var days = (d.schedule && d.schedule.days) || []; return groups(days).map(function (g) { return { label: label(g), value: value(g.day) }; }); }
  // frase do site: "Segunda a sexta, das 07h às 12h e das 14h às 18h"
  function hoursText(d) {
    var days = (d.schedule && d.schedule.days) || [];
    return groups(days).filter(function (g) { return g.day && g.day.open; }).map(function (g) { return label(g) + ', ' + value(g.day); }).join('; ');
  }
  function openingSpecs(d) {
    var days = (d.schedule && d.schedule.days) || [], specs = [];
    days.forEach(function (day, i) {
      if (!day || !day.open) return;
      (day.breakOn ? [[day.from, day.breakFrom], [day.breakTo, day.to]] : [[day.from, day.to]]).forEach(function (r) {
        var ex = specs.filter(function (s) { return s.opens === r[0] && s.closes === r[1]; })[0];
        if (ex) ex.dayOfWeek.push(SCHEMA_DAYS[i]);
        else specs.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: [SCHEMA_DAYS[i]], opens: r[0], closes: r[1] });
      });
    });
    return specs;
  }

  // ---------- página ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function base(d) { return String(d.siteUrl || '').replace(/\/+$/, ''); }
  function abs(d, p) { return !p ? '' : /^https?:/.test(p) ? p : base(d) + '/' + String(p).replace(/^\/+/, ''); }
  function initials(n) { var w = String(n || '').trim().split(/\s+/).filter(Boolean); return w.length > 1 ? (w[0][0] + w[w.length - 1][0]).toUpperCase() : (w[0] || '?')[0].toUpperCase(); }
  function jsStr(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function ldScript(comment, obj) { return '  <!-- ===== JSON-LD: ' + comment + ' ===== -->\n  <script type="application/ld+json">\n' + JSON.stringify(obj, null, 2).replace(/</g, '\\u003c').replace(/^/gm, '  ') + '\n  </script>\n\n'; }

  function renderIndex(data) {
    var d = clone(data);
    d.seo = d.seo || {}; d.tags = d.tags || {}; d.contact = d.contact || {}; d.address = d.address || {};
    var url = base(d) + '/', wa = 'https://wa.me/' + String(d.contact.whatsapp || '').replace(/\D/g, '');
    var a = d.address;
    var share = d.shareImage || d.logo;
    d._ = {
      url: url,
      wa: wa,
      waMsg: wa + (d.contact.whatsappMessage ? '?text=' + encodeURIComponent(d.contact.whatsappMessage) : ''),
      addressFull: a.street + ' - ' + a.district + ', ' + a.city + ' - ' + a.state + ', ' + a.zip,
      addressShort: a.street + ' - ' + a.district + ', ' + a.city + ' - ' + a.state,
      hoursText: hoursText(d),
      year: new Date().getFullYear(),
      shareAbs: abs(d, share),
      shareType: /\.png(\?|$)/i.test(share) ? 'image/png' : /\.webp(\?|$)/i.test(share) ? 'image/webp' : 'image/jpeg',
      shareW: d.shareImage ? 1200 : '', shareH: d.shareImage ? 630 : '',
      shareTitle: d.seo.shareTitle || d.seo.title,
      shareDesc: d.seo.shareDescription || d.seo.description,
      clinicMs: Math.max(2, Number(d.clinic && d.clinic.interval) || 6) * 1000,
      slidesJs: '[\n' + ((d.clinic && d.clinic.photos) || []).map(function (p) { return "          { src: '" + jsStr(p.src) + "', title: '" + jsStr(p.title) + "', desc: '" + jsStr(p.desc) + "' }"; }).join(',\n') + '\n        ]',
      stars: (function () { var n = Math.max(0, Math.min(5, Number(d.reviews && d.reviews.stars) || 5)), s = ''; for (var i = 0; i < 5; i++) s += '              <svg class="w-5 h-5' + (i < n ? '' : ' text-gray-300') + '" fill="currentColor" viewBox="0 0 20 20">' + STAR + '</svg>\n'; return s; })()
    };
    (d.stats || []).forEach(function (s) { s._svg = icon(s.icon); });
    ((d.services && d.services.items) || []).forEach(function (s) { s._svg = icon(s.icon); s._wa = d._.waMsg; });
    ((d.differentials && d.differentials.items) || []).forEach(function (s) { s._svg = icon(s.icon); });
    ((d.reviews && d.reviews.items) || []).forEach(function (r) { r._initials = r.initials || initials(r.name); });

    // dados estruturados (Google)
    var org = base(d) + '/#organization';
    d._.jsonld = ldScript('BLOCO 1 - Organization', { '@context': 'https://schema.org', '@type': 'Organization', '@id': org, name: d.name, url: url, logo: abs(d, d.logo), sameAs: (d.contact.instagrams || []).map(function (i) { return i.url; }) }) +
      ldScript('BLOCO 2 - LocalBusiness (MedicalClinic)', { '@context': 'https://schema.org', '@type': 'MedicalClinic', '@id': org, name: d.name, image: abs(d, d.schemaImage || (d.clinic && d.clinic.photos && d.clinic.photos[0] && d.clinic.photos[0].src) || d.logo), url: url, telephone: d.contact.phone,
        address: { '@type': 'PostalAddress', streetAddress: a.street + ' - ' + a.district, addressLocality: a.city, addressRegion: a.state, postalCode: a.zip, addressCountry: 'BR' },
        openingHoursSpecification: openingSpecs(d), areaServed: { '@type': 'Place', name: a.areaServed || a.city } }) +
      ldScript('BLOCO 3 - WebSite', { '@context': 'https://schema.org', '@type': 'WebSite', '@id': base(d) + '/#website', url: url, name: d.name, publisher: { '@id': org } }) +
      ldScript('BLOCO 4 - FAQPage', { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': base(d) + '/#faq', mainEntity: ((d.faq && d.faq.items) || []).map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) }) +
      ldScript('BLOCO 5 - Service (um por serviço)', ((d.services && d.services.items) || []).map(function (s) { return { '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.schemaText || s.text, provider: { '@id': org }, areaServed: a.city + ' - ' + a.state }; })) +
      ldScript('BLOCO 6 - BreadcrumbList', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: url }] });

    // contagem de visitas e cliques (Central de Sites) — anônima, sem cookies
    var an = d.analytics && d.analytics.endpoint && d.analytics.site ? { e: d.analytics.endpoint, s: d.analytics.site } : null;
    d._.analytics = an ? '  <script>(' + analyticsRuntime.toString() + ')(' + JSON.stringify(an) + ');</script>\n' : '';
    return render(TEMPLATE, d);
  }
  function analyticsRuntime(A) {
    var h = location.hostname, d = document;
    if (window.top !== window || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|0\.0\.0\.0)/.test(h) || navigator.webdriver) return;
    var qs = {}; try { var sp = new URLSearchParams(location.search); qs = { us: sp.get('utm_source') || '', um: sp.get('utm_medium') || '', uc: sp.get('utm_campaign') || '' }; } catch (e) { /* */ }
    var send = function (o) {
      o.s = A.s; o.w = window.innerWidth; o.r = d.referrer; o.lg = navigator.language || ''; o.us = qs.us; o.um = qs.um; o.uc = qs.uc;
      var b = JSON.stringify(o), u = A.e.replace(/\/+$/, '') + '/t';
      try { if (navigator.sendBeacon && navigator.sendBeacon(u, new Blob([b], { type: 'text/plain' }))) return; } catch (e) { /* */ }
      try { fetch(u, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }); } catch (e) { /* */ }
    };
    send({ p: location.pathname });
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-ev]'); if (a) send({ e: 'click', l: a.getAttribute('data-ev') }); }, true);
  }

  function renderRobots(d) {
    return 'User-agent: *\nAllow: /\n\nSitemap: ' + base(d) + '/sitemap.xml\n';
  }
  function renderSitemap(d) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>' + esc(base(d)) + '/</loc>\n    <lastmod>' + new Date().toISOString().slice(0, 10) + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n';
  }

  return { renderIndex: renderIndex, renderRobots: renderRobots, renderSitemap: renderSitemap, scheduleLines: scheduleLines, ICON_NAMES: ICON_NAMES };
});
