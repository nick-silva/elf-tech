// node build.js            -> dist/      the folder to put on the web server
// node build.js preview    -> preview-dist/   the same pages with a pretend server, for looking at without hosting
const fs = require('fs'),
  path = require('path'),
  at = (...p) => path.join(__dirname, ...p),
  read = (...p) => fs.readFileSync(at(...p), 'utf8');
const preview = process.argv[2] === 'preview',
  out = preview ? 'preview-dist' : 'dist';
const mine = at(out, 'config.php'), // a config.php that was already filled in stays where it is
  config = !preview && fs.existsSync(mine) ? fs.readFileSync(mine) : null;
fs.rmSync(at(out), { recursive: true, force: true });
const put = (f, t) => {
  fs.mkdirSync(path.dirname(at(out, f)), { recursive: true });
  fs.writeFileSync(at(out, f), t);
};
// the 3D engine, with the neutral settings in front of it
const parts = JSON.parse(read('engine', 'order.json')).map(f => read('engine', f));
const app = [read('src', 'config.js'), ...parts].join('\n').split('@@LAND@@').join(read('engine', 'land.txt').trim());
new Function(app);
// leaves out indents and whole-line comments, which saves a phone an eighth of the download
put('play/engine.js', app.replace(/^[ \t]+/gm, '').replace(/^\/\/.*\n/gm, ''));
put('play/three.min.js', read('engine', 'three.min.js'));
put('play/play.js', read('src', 'play.js'));
// the list of sets, bags and steps for the office comes from the engine itself, so it is never out of date
const sets = new Function(app.slice(app.indexOf('const SETS = {}'), app.indexOf('/* ===== 3D: one geometry')) + ';return SETS')();
put(
  'sets.js',
  'const SETS_LIST = ' +
    JSON.stringify(
      Object.values(sets).map(s => {
        const bags = s.bags().map(b => b.steps.length);
        return {
          id: s.id,
          name: s.name,
          blurb: s.blurb,
          pieces: s.bags().reduce((n, b) => n + b.steps.reduce((m, v) => m + v.parts.length, 0), 0),
          bags,
          steps: bags.reduce((p, q) => p + q, 0)
        };
      })
    ) +
    ';\n'
);
// a picture of each, for picking a first set. A new set needs one too
for (const id of Object.keys(sets)) put(`sets/${id}.webp`, fs.readFileSync(at('src', 'sets', id + '.webp')));
const csp = preview
  ? ''
  : `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'">`;
// the engine's own page, with its scripts swapped for a loader that first asks who is playing
let page = read('engine', 'page.html');
const cut = (a, b) => {
  if (!a.test(page)) throw new Error('engine/page.html has changed: ' + a);
  page = page.replace(a, () => b);
};
cut(/<meta name="robots" content="noindex">\n/, '<meta name="robots" content="noindex">\n' + csp + '\n');
cut(
  /@@FONTS@@/,
  '#door{position:fixed;inset:0;z-index:9;background:#0a2a70;padding:18vh max(24px,calc(50vw - 260px))}#door h1{font-size:44px;line-height:1.05;margin:0 0 10px}#door p{font-size:21px;color:#cfe6ff;margin:0 0 20px}#door button{min-height:56px;padding:0 24px;border:0;background:#f23c30;color:#fff;font:700 22px "Saira Condensed","Arial Narrow",sans-serif}'
);
cut(/<style>/, '<link rel="stylesheet" href="../fonts.css">\n<style>');
cut(
  /<script type="application\/json" id="catalog">[\s\S]*<\/body>/,
  '<div id="door"><h1>Elf Tech</h1><p>Finding the North Pole.</p><button type="button" hidden>Try again</button></div>\n<script src="../api.js"></script><script src="play.js"></script>\n</body>'
);
put('play/index.html', page);
// the page for anyone: the same, with its own words in front, and something for a message app to show beside the link
cut(
  /<title>Elf Tech<\/title>\n/,
  '<title>Elf Tech</title>\n<meta property="og:title" content="Elf Tech"><meta property="og:description" content="Step into a workshop under the North Pole, and build a brick set piece by piece.">\n'
);
cut(/<script src="play.js"><\/script>/, '<script src="anyone.js"></script><script src="../play/play.js"></script>');
put('try/index.html', page);
put('try/anyone.js', read('src', 'anyone.js'));
for (const p of ['setup', 'office']) {
  put(`${p}/index.html`, read('src', p + '.html').replace('@@CSP@@', csp));
  put(`${p}/${p}.js`, read('src', p + '.js'));
}
put('fonts.css', '/* Licenses: see licenses.txt */\n' + read('engine', 'fonts.css'));
put('family.css', read('src', 'family.css'));
put('kid-form.js', read('src', 'kid-form.js'));
put('qrcode.js', read('src', 'vendor', 'qrcode.js'));
put('icon.svg', read('src', 'icon.svg'));
put('licenses.txt', read('LICENSE') + '\n\n' + read('THIRD-PARTY-LICENSES.txt'));
put('set.webp', fs.readFileSync(at('src', 'set.webp')));
if (preview) {
  put('api.js', read('preview', 'api.js'));
  put('index.html', read('preview', 'index.html'));
  put('server.js', read('preview', 'server.js'));
} else {
  put('count/index.html', read('src', 'count.html').replace('@@CSP@@', csp));
  put('count/count.js', read('src', 'count.js'));
  put('api.js', read('src', 'api.js'));
  put(
    'index.html',
    '<!DOCTYPE html><meta charset="utf-8"><title>Elf Tech</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=setup/"><a href="setup/">Set up Elf Tech</a>\n'
  );
  for (const f of ['api.php', 'store.php', 'mail.php', '.htaccess', 'config.sample.php']) put(f, read('site', f));
}
// Every script and style address gets a mark of what is in the file, so browsers can keep it for good and an update never mixes old
// with new. A compressed copy with the same mark goes beside it (see .htaccess).
if (!preview) {
  const zlib = require('zlib'),
    crypto = require('crypto'),
    hash = f =>
      crypto
        .createHash('sha256')
        .update(fs.readFileSync(at(out, f)))
        .digest('hex')
        .slice(0, 10);
  const stamp = f =>
    put(
      f,
      fs.readFileSync(at(out, f), 'utf8').replace(/((?:src|href)="|load\(')([^":']+\.(?:js|css))(?=["'])/g, (m, a, to) => {
        const file = path.join(path.dirname(f), to),
          v = hash(file),
          t = fs.readFileSync(at(out, file));
        put(`${file}.${v}.gz`, zlib.gzipSync(t, { level: 9 }));
        return `${a}${to}?v=${v}`;
      })
    );
  for (const f of [
    'play/play.js',
    'play/index.html',
    'try/index.html',
    'setup/index.html',
    'office/index.html',
    'count/index.html'
  ])
    stamp(f); // play.js first, because its own mark depends on the marks in it
}
if (config) put('config.php', config);
console.log(out, 'is ready');
