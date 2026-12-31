// What someone sees when they tap an Evenly invite link without the Android app. iPhones and computers go on to the website, where they join right away. The link's code comes after #.
// It asks the server only for the group's name and who sent the link. Everything from the server is put in as text, never as HTML.
(() => {
  const page = document.getElementById('page'), { server, web, play } = page.dataset, agent = navigator.userAgent;
  const phone = /android/i.test(agent) ? 'android' : 'other';
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const img = (name) => { const e = el('img'); e.src = `../pages/${name}`; e.alt = ''; return e; };
  const link = (cls, text, href) => { const e = el('a', cls, text); e.href = href; return e; };
  const button = (cls, text, onClick) => { const e = el('button', cls, text); e.type = 'button'; e.addEventListener('click', onClick); return e; };
  const row = (name, title, text) => el('div', 'row', img(name), el('div', '', el('b', '', title), el('span', '', text)));
  const brand = () => { const e = el('div', 'brand'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'Evenly'); return e; };
  const show = (...kids) => page.replaceChildren(brand(), ...kids);
  const middle = (title, text) => el('div', 'middle', img('key.webp'), el('h1', '', title), el('p', '', text));

  let token = '', missing = false;
  const read = () => { const [, t, no] = location.hash.match(/^#([a-f0-9]{16,64})(\.none)?$/) ?? []; token = t ?? ''; missing = !!no; };
  // Opens the app. When it isn't on this phone, Android comes back here with ".none", and the page says so.
  const open = () => link('link', 'I have Evenly, open it', `intent://join/${token}#Intent;scheme=flat405;${play ? '' : 'package=com.saisrikar.flat405;'}S.browser_fallback_url=${encodeURIComponent(`${location.origin}${location.pathname}#${token}.none`)};end`);

  function invite({ group, kind, by }) {
    const top = el('div', 'card group', img(kind === 'flat' ? 'house.webp' : kind === 'trip' ? 'suitcase.webp' : 'star.webp'), el('div', '', by ? `${by} invited you to` : "You're invited to", el('h1', '', group)));
    const what = el('div', 'card', row('cash.webp', 'Add what you paid', 'Evenly splits it between everyone'), row('coin.webp', 'See who owes whom', 'No sums, no awkward messages'));
    const policy = el('p', 'small', 'You sign in with Google. ', link('', 'Privacy policy', '../privacy/'));
    show(top, what,
      // Until Evenly is on Google Play (PLAY in scripts/webExport.mjs), the website is the way in, so nobody has to ask for the app.
      play ? el('div', 'card', el('h2', '', 'How to join'), el('ol', '', el('li', '', el('span', '', 'Install Evenly from Google Play.')), el('li', '', el('span', '', `Tap the invite link again. It opens ${group}.`))))
        : el('div', 'card', el('h2', '', 'Join in your browser'), el('p', 'soft', `Sign in and you’re in ${group}. There’s nothing to install.`)),
      el('div', 'end', ...(missing ? [el('p', 'note', "Evenly isn't on this phone yet.")] : []),
        play ? link('button', 'Get it on Google Play', `https://play.google.com/store/apps/details?id=${play}`) : link('button', `Join ${group}`, `${web}#t=${token}`), open(), policy));
  }

  async function load() {
    read();
    if (!token) return show(middle('This invite link is broken', 'Ask the person who sent it for a new link. It takes them a few seconds.'));
    if (phone !== 'android') return location.replace(`${web}#t=${token}`);
    show(middle('Opening your invite', 'One moment.'));
    try {
      const r = await fetch(`${server}/functions/v1/invite?card=1&t=${token}`, { signal: AbortSignal.timeout(12000) }), c = await r.json();
      if (!r.ok) throw new Error('server');
      if (c.status !== 'ok') return show(middle('This invite has expired', 'Ask the person who sent it for a new link. It takes them a few seconds.'), open());
      invite(c);
    } catch { show(middle("Couldn't load the invite", 'Check your internet and try again.'), button('button', 'Try again', () => void load())); }
  }
  window.addEventListener('hashchange', () => void load());
  void load();
})();
