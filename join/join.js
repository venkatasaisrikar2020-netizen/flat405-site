// What someone sees when they tap an Evenly invite link on a phone without Evenly. The link's code comes after #, so this site never gets it.
// It asks the server only for the group's name and who sent the link. Everything from the server is put in as text, never as HTML.
(() => {
  const LINK = 'https://coggsmoodejlnyyazgrn.supabase.co/functions/v1/invite', page = document.getElementById('page');
  const phone = /android/i.test(navigator.userAgent) ? 'android' : /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'iphone' : 'computer';
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const img = (name) => { const e = el('img'); e.src = `img/${name}`; e.alt = ''; return e; };
  const link = (cls, text, href) => { const e = el('a', cls, text); e.href = href; return e; };
  const button = (cls, text, onClick) => { const e = el('button', cls, text); e.type = 'button'; e.addEventListener('click', onClick); return e; };
  const brand = () => el('div', 'brand', img('logo.svg'), 'Evenly');
  const row = (tile, name, title, text) => el('div', 'row', el('div', `tile ${tile}`, img(name)), el('div', '', el('b', '', title), el('span', '', text)));
  const steps = (...list) => el('div', 'card', el('h2', '', 'How to join'), el('ol', '', ...list.map((t) => el('li', '', el('span', '', t)))));
  const show = (...kids) => page.replaceChildren(brand(), ...kids);
  const middle = (title, text) => el('div', 'middle', img('key.webp'), el('h1', '', title), el('p', '', text));

  let token = '', missing = false;
  const read = () => { const [, t, no] = location.hash.match(/^#([a-f0-9]{16,64})(\.none)?$/) ?? []; token = t ?? ''; missing = !!no; };
  // Opens the app. When it isn't on this phone, Android comes back here with ".none", and the page says so.
  const open = () => link('link', 'I have Evenly, open it', `intent://join/${token}#Intent;scheme=flat405;package=com.saisrikar.flat405;S.browser_fallback_url=${encodeURIComponent(`${location.origin}${location.pathname}#${token}.none`)};end`);
  const whatsApp = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
  const copy = (cls) => button(cls, 'Copy the invite link', async (e) => {
    const b = e.currentTarget, url = `${LINK}?t=${token}`;
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch { window.prompt('Copy this link', url); }
  });

  function invite({ group, kind, by }) {
    const who = by || 'the person who sent it', hi = by ? `Hi ${by}, ` : 'Hi, ';
    const top = el('div', 'group', el('div', 'tile big', img(kind === 'flat' ? 'house.webp' : kind === 'trip' ? 'suitcase.webp' : 'star.webp')),
      el('div', '', el('div', 'by', by ? `${by} invited you to` : "You're invited to"), el('h1', '', group)));
    const policy = el('p', 'small', 'You sign in with Google. ', link('', 'Privacy policy', '../privacy/'));
    if (phone === 'android') return show(top,
      el('div', 'card', row('', 'cash.webp', 'Add what you paid', 'Evenly splits it between everyone'), row('sun', 'coin.webp', 'See who owes whom', 'No sums, no awkward messages')),
      steps(`Ask ${who} for the app and install it.`, `Tap the invite link again. It opens ${group}.`),
      el('div', 'end', ...(missing ? [el('p', 'note', "Evenly isn't on this phone yet.")] : []),
        link('button', by ? `Ask ${by} on WhatsApp` : 'Ask on WhatsApp', whatsApp(`${hi}can you send me the Evenly app? I want to join ${group}.`)), open(), policy));
    if (phone === 'computer') return show(top,
      el('div', 'card', el('h2', 'large', 'Open this link on your Android phone'), el('p', 'soft', 'Evenly is an Android app. Send the link to your phone and tap it there.')), el('div', 'end', copy('button'), policy));
    const flat = kind === 'flat', what = kind === 'trip' ? 'the trip' : 'the group';
    return show(top,
      el('div', 'card', el('h2', 'large', 'Evenly works on Android phones'), el('p', 'soft', flat ? `Let ${who} know, so you can agree how to share costs until you have an Android phone.`
        : `You can still be part of ${what}. ${by || 'They'} can add your name and split costs with you, and tell you what you owe.`)),
      el('div', 'card', el('h2', '', 'Have an Android phone too?'), el('p', 'soft', 'Open the same invite link there.')),
      el('div', 'end', link('button', flat ? (by ? `Tell ${by} on WhatsApp` : 'Tell them on WhatsApp') : (by ? `Ask ${by} to add me` : 'Ask them to add me'),
        whatsApp(flat ? `${hi}Evenly only works on Android, so I can't join ${group} from this phone.` : `${hi}Evenly only works on Android. Can you add my name to ${group}?`)), copy('link')));
  }

  async function load() {
    read();
    if (!token) return show(middle('This invite link is broken', 'Ask the person who sent it for a new link. It takes them a few seconds.'));
    show(middle('Opening your invite', 'One moment.'));
    try {
      const r = await fetch(`${LINK}?card=1&t=${token}`, { signal: AbortSignal.timeout(12000) }), c = await r.json();
      if (!r.ok) throw new Error('server');
      if (c.status !== 'ok') return show(middle('This invite has expired', 'Ask the person who sent it for a new link. It takes them a few seconds.'), ...(phone === 'android' ? [open()] : []));
      invite(c);
    } catch { show(middle("Couldn't load the invite", 'Check your internet and try again.'), button('button', 'Try again', () => void load())); }
  }
  window.addEventListener('hashchange', () => void load());
  void load();
})();
