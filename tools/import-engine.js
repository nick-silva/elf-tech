// node tools/import-engine.js <folder with the engine source> [file with words that must not appear]
// Copies the 3D engine (sets, building, play mode) into engine/ and turns the parts that were written for one
// home into parts any family can use. Each change below must match exactly once: if the engine has moved on and one
// does not, this stops and names it, and nothing is written.
const fs = require('fs'), path = require('path');
const [from, words] = process.argv.slice(2); if (!from) { console.error('usage: node tools/import-engine.js <engine source folder> [private words file]'); process.exit(1); }
const out = path.join(__dirname, '..', 'engine'), files = fs.readdirSync(from).filter(f => /^(\d+[a-z]?-.*\.js|page\.html|fonts\.css|land\.txt|three\.min\.js)$/.test(f) && f !== '1-config.js');
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(from, f), 'utf8')]));
const swap = (f, a, b) => { const n = a instanceof RegExp ? (src[f].match(new RegExp(a.source, 'g')) || []).length : src[f].split(a).length - 1; if (n !== 1) throw new Error(`${f}: expected once, found ${n} times: ${String(a).slice(0, 80)}`); src[f] = src[f].replace(a, () => b); };

// progress is kept apart for each family, and the first kid is whoever the play link belongs to
swap('8-build.js', "const KEY = 'elf-tech-3', OLDKEY = 'elf-tech-golden-scorpion-2';", 'const KEY = CONFIG.saveKey;');
swap('8-build.js', /const old = read\(OLDKEY\); DATA = obj\(read\(KEY\) \|\| \(old \? .*? : \{\}\)\);/, 'DATA = obj(read(KEY));');
swap('8-build.js', /if \(!CONFIG\.players\[DATA\.who\]\) DATA\.who = '\w+';/, 'if (!CONFIG.players[DATA.who]) DATA.who = CONFIG.first;');
swap('8-build.js', / \/\/ index\.html#\w+ also picks the player/, '');
// the server is reached through CONFIG.server.call, so the same engine runs on a website or in the preview
swap('8-build.js', "location.protocol !== 'http:') return; LINE.busy", '!CONFIG.server.on) return; LINE.busy');
swap('8-build.js', 'const r = await fetch(CONFIG.server.hello,', 'const r = await CONFIG.server.call(CONFIG.server.hello,');
swap('8-build.js', '!/^http/.test(location.protocol)) return; sending', '!CONFIG.server.on) return; sending');
swap('8-build.js', 'const r = await fetch(S.path,', 'const r = await S.call(S.path,');
swap('8-build.js', '* 1000 : 4000); document.hidden', '* 1000 : CONFIG.server.every); document.hidden');
// the signal can start anywhere
swap('6-world.js', /const stops = \[\[.*?\]\]/, 'const stops = CONFIG.stops');
swap('7-intro.js', 'drawGlobe(0, 0, 1.66 + t * .004, tilt, k)', 'drawGlobe(0, 0, 1.66 + CONFIG.turn + t * .004, tilt, k)');
swap('7-intro.js', "text(this.lat.toFixed(1) + '°', x,", "const la = Math.abs(this.lat).toFixed(1); text(la + '°', x,");
swap('7-intro.js', "text('north', x + width(this.lat.toFixed(1) + '°',", "text(this.lat < 0 ? 'south' : 'north', x + width(la + '°',");
swap('99-main.js', /\/\/ hidden speed read-out for \w+:/, '// hidden speed read-out:');

// our own word for the little people
for (const f of Object.keys(src).filter(f => /^\d/.test(f))) src[f] = src[f].replace(/minifig(ure)?/gi, 'figure');

// the order the engine's own build puts its files in
const order = (fs.readFileSync(path.join(from, 'build.js'), 'utf8').match(/\[('\d+-[^\]]*)\]/) || [])[1]; if (!order) throw new Error('build.js: no list of files found');
const list = order.split(',').map(s => s.trim().replace(/'/g, '')).filter(f => f !== '1-config.js'); for (const f of list) if (!src[f]) throw new Error('missing ' + f);
src['order.json'] = JSON.stringify(list) + '\n';

const all = Object.entries(src).filter(([f]) => f !== 'three.min.js');
if (words) for (const w of fs.readFileSync(words, 'utf8').split('\n').map(s => s.trim()).filter(Boolean)) for (const [f, t] of all) if (new RegExp(`\\b${w}\\b`, 'i').test(t)) throw new Error(`${f} still says "${w}"`);
for (const f of fs.existsSync(out) ? fs.readdirSync(out) : []) fs.unlinkSync(path.join(out, f));
fs.mkdirSync(out, { recursive: true }); for (const [f, t] of Object.entries(src)) fs.writeFileSync(path.join(out, f), t);
console.log('imported', list.join(', '));
