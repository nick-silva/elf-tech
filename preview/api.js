// The preview's stand-in for src/api.js: calls go to the pretend server in the page around this one.
const ELF = {
  n: 0,
  waiting: new Map(),
  call(what, body) {
    return new Promise(ok => {
      const id = ++this.n,
        t = setTimeout(() => {
          this.waiting.delete(id);
          ok({ ok: false, code: 0 });
        }, 12000);
      this.waiting.set(id, a => {
        clearTimeout(t);
        ok(a);
      });
      parent.postMessage({ elf: 'call', id, what, body: JSON.parse(JSON.stringify(body)) }, '*');
    });
  },
  link: (page, key) => `https://your-site.example/elf-tech/${page}/#${key}`,
  open(page, key) {
    parent.postMessage({ elf: 'open', page, key }, '*');
  }
};
addEventListener('message', e => {
  if (e.source !== parent || !e.data || e.data.elf !== 'answer') return;
  const f = ELF.waiting.get(e.data.id);
  if (f) {
    ELF.waiting.delete(e.data.id);
    f(e.data.answer);
  }
});
