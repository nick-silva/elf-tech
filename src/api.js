// How the pages reach the server. The preview swaps this one file for a pretend server.
const ELF = {
  async call(what, body) {
    const stop = new AbortController(),
      t = setTimeout(() => stop.abort(), what === 'mail' ? 40000 : 12000);
    try {
      const r = await fetch('../api.php?do=' + what, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: stop.signal
      });
      const a = await r.json().catch(() => ({}));
      return { ...a, ok: r.ok && a.ok === true, code: r.status };
    } catch (e) {
      return { ok: false, code: 0 };
    } finally {
      clearTimeout(t);
    }
  },
  // play and office links carry their key after the #, which is never sent to a web server
  link: (page, key) => new URL(`../${page}/#${key}`, location.href).href
};
