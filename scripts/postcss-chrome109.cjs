/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * O Radio Hotel usa Windows 7, cujo último Chrome é o 109. O Tailwind 4 gera cores que só existem
 * a partir do Chrome 111 (oklch, color-mix e degradê "in oklab"): sem isto, textos somem e fundos
 * translúcidos ficam opacos. O Swiper usa CSS aninhado (Chrome 112), que aqui é desfeito. As cores
 * viram hex/rgba, com o mesmo resultado visual, na geração do CSS.
 */
const { transform, Features } = require('lightningcss');

const clamp = (n) => Math.min(1, Math.max(0, n));

function oklchToRgb(body) {
  const [coords, alpha] = body.split('/').map((s) => s.trim());
  const parts = coords.split(/\s+/);
  const num = (s) => (s === 'none' ? 0 : parseFloat(s));
  const L = parts[0].endsWith('%') ? num(parts[0]) / 100 : num(parts[0]);
  const C = num(parts[1]);
  const h = (num(parts[2]) * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.round(255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
  const al = !alpha ? 1 : alpha.endsWith('%') ? parseFloat(alpha) / 100 : parseFloat(alpha);
  return format([...rgb, al]);
}

const format = ([r, g, b, a]) =>
  a >= 1 ? `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}` : `rgba(${r}, ${g}, ${b}, ${+a.toFixed(4)})`;

function parseColor(value) {
  const v = value.trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = h.match(/../g).map((x) => parseInt(x, 16));
    return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1];
  }
  const rgba = v.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  return rgba ? rgba.slice(1).map(Number) : null;
}

const plugin = () => ({
  postcssPlugin: 'chrome109',
  OnceExit(root, { AtRule, parse }) {
    let nested = false;
    root.walkRules((r) => { if (r.parent.type === 'rule') nested = true; });
    if (nested) {
      const { code } = transform({
        filename: 'nested.css',
        code: Buffer.from(root.toString()),
        include: Features.Nesting,
        targets: { chrome: 109 << 16 },
      });
      const flat = parse(code.toString(), { from: root.source?.input.file });
      root.removeAll();
      root.append(flat.nodes);
    }

    root.walkDecls((d) => {
      if (d.value.includes('oklch(')) d.value = d.value.replace(/oklch\(([^()]*)\)/g, (_, b) => oklchToRgb(b));
    });

    const vars = {};
    root.walkRules(/:root/, (r) => r.each((d) => { if (d.type === 'decl' && d.prop.startsWith('--')) vars[d.prop] = d.value; }));
    const resolve = (v, depth = 0) => {
      const ref = v.trim().match(/^var\((--[\w-]+)\)$/);
      return ref && depth < 5 ? resolve(vars[ref[1]] || '', depth + 1) : parseColor(v);
    };

    root.walkDecls((d) => {
      if (!d.value.includes('color-mix(')) return;
      d.value = d.value
        .replace(/color-mix\(in \w+,\s*(var\(--[\w-]+\)|#[0-9a-f]+)\s*([\d.]+)%,\s*transparent\)/gi, (all, color, pct) => {
          const c = resolve(color);
          return c ? format([c[0], c[1], c[2], (c[3] * pct) / 100]) : all;
        })
        // A opacidade da sombra é sempre 100% neste site
        .replace(/color-mix\(in \w+,\s*(rgba\([^()]*\)|#[0-9a-f]+)\s*var\(--tw-shadow-alpha\),\s*transparent\)/gi, '$1');
    });
    root.walkAtRules('supports', (at) => {
      if (!/color-mix\(/.test(at.params) || /\bnot\b/.test(at.params)) return;
      let pending = false;
      at.walkDecls((d) => { if (d.value.includes('color-mix(')) pending = true; });
      if (!pending) at.replaceWith(at.nodes);
    });

    // Degradê: navegador novo continua com "in oklab"; o antigo recebe a versão simples
    const gradients = [];
    root.walkDecls('--tw-gradient-position', (d) => {
      if (/ in oklab$/.test(d.value) && d.parent.type === 'rule') gradients.push(d);
    });
    gradients.forEach((d) => {
      const modern = d.clone();
      d.value = d.value.replace(/ in oklab$/, '');
      const at = new AtRule({ name: 'supports', params: '(background-image: linear-gradient(in lab, red, red))' });
      const rule = d.parent.clone({ nodes: [] });
      rule.append(modern);
      at.append(rule);
      d.parent.after(at);
    });
  },
});
plugin.postcss = true;
module.exports = plugin;
