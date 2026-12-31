// The rent and the trip calculator (scripts/publicPages.mjs writes their pages, with an example worked out). Nothing typed here is kept or sent.
(() => {
  // Money is whole paise, like everywhere in Evenly.
  const paise = (s) => { const n = Number(String(s).replace(/[^\d.]/g, '')); return n > 0 && n < 1e9 ? Math.round(n * 100) : 0; };
  const rs = (p) => `₹${(p / 100).toLocaleString('en-IN', p % 100 ? { minimumFractionDigits: 2 } : {})}`;
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  /** Shares that add up to the paisa: what is left over goes to the largest rests. */
  const share = (total, parts) => { const sum = parts.reduce((a, b) => a + b, 0), out = parts.map((p) => Math.floor((total * p) / sum)), rest = parts.map((p, i) => [((total * p) / sum) - out[i], i]).sort((a, b) => b[0] - a[0]); let left = total - out.reduce((a, b) => a + b, 0); for (let k = 0; left > 0; k++, left--) out[rest[k % rest.length][1]]++; return out; };
  const line = (pic, title, note, amount) => { const t = el('div', 'fl', el('b', '', title)); if (note) t.append(el('small', '', note)); return el('div', 'ln', pic, t, el('b', 'amt', amount)); };
  const values = (row) => [...row.querySelectorAll('input')].map((i) => i.value.trim());

  /** Rows of boxes: more can be added, and any beyond `least` taken away. */
  function rows(box, least, most, work) {
    const list = box.querySelector('.rows'), adder = box.querySelector('.addr');
    const tidy = () => { const more = list.children.length > least; for (const r of list.children) { r.classList.toggle('more4', more); const x = r.querySelector('.x'); if (more && !x) { const b = el('button', 'x', '×'); b.type = 'button'; b.setAttribute('aria-label', `Remove ${values(r)[0] || 'this row'}`); b.addEventListener('click', () => { r.remove(); tidy(); work(); }); r.append(b); } else if (!more && x) x.remove(); } adder.hidden = list.children.length >= most; };
    adder.addEventListener('click', () => { const r = list.lastElementChild.cloneNode(true); r.querySelector('.x')?.remove(); r.querySelectorAll('input').forEach((i, k) => { i.value = i.getAttribute('aria-label') === 'People' ? '1' : ''; if (!k) setTimeout(() => i.focus()); }); list.append(r); tidy(); work(); });
    box.addEventListener('input', work); tidy(); return () => [...list.children].map(values);
  }

  const rent = document.getElementById('rent');
  if (rent) {
    const out = rent.querySelector('.out'), bed = out.querySelector('img').cloneNode(), total = document.getElementById('total');
    const read = rows(rent, 2, 12, work);
    function work() {
      const all = paise(total.value), rooms = read().map(([name, size, people], i) => ({ name: name || `Room ${i + 1}`, size: Number(size.replace(/[^\d.]/g, '')) || 0, people: Math.min(20, Math.max(1, Math.round(Number(people)) || 1)) })), sqft = rooms.reduce((a, r) => a + r.size, 0);
      if (!all || !sqft) { out.replaceChildren(el('p', 'sm', all ? 'Type the size of each room.' : 'Type the rent.')); return; }
      const parts = share(all, rooms.map((r) => r.size));
      out.replaceChildren(...rooms.map((r, i) => line(bed.cloneNode(), r.name, r.people > 1 ? `${r.people} people, ${rs(Math.round(parts[i] / r.people))} each` : `${r.size} of ${Number(sqft.toFixed(2))} sq ft`, rs(parts[i]))));
    }
  }

  const trip = document.getElementById('trip');
  if (trip) {
    const out = trip.querySelector('.out'), head = trip.querySelector('.head'), sum = trip.querySelector('.sum'), copy = trip.querySelector('.copy'), says = copy.querySelector('span'), label = says.textContent;
    let words = '';
    const read = rows(trip, 2, 30, work);
    function work() {
      const people = read().map(([name, amount], i) => ({ name: name || `Person ${i + 1}`, paid: paise(amount) })), total = people.reduce((a, p) => a + p.paid, 0), parts = share(total, people.map(() => 1)), bal = people.map((p, i) => p.paid - parts[i]), moves = [];
      for (;;) { const g = bal.indexOf(Math.max(...bal)), d = bal.indexOf(Math.min(...bal)), a = Math.min(bal[g], -bal[d]); if (a <= 0) break; moves.push([d, g, a]); bal[g] -= a; bal[d] += a; }
      head.textContent = moves.length === 1 ? '1 payment settles everything' : `${moves.length} payments settle everything`;
      out.replaceChildren(...moves.map(([d, g, a]) => line(Object.assign(el('span', `av c${d % 3}`, people[d].name[0].toUpperCase()), { ariaHidden: 'true' }), `${people[d].name} pays ${people[g].name}`, '', rs(a))));
      const same = parts.every((p) => p === parts[0]), even = people.filter((p, i) => total && p.paid === parts[i]).map((p) => p.name);
      sum.textContent = !total ? 'Type what each person paid.' : `The trip cost ${rs(total)}, so ${same ? '' : 'about '}${rs(Math.round(total / people.length))} each.${even.length === 1 && moves.length ? ` ${even[0]} paid exactly that and owes nothing.` : !moves.length ? ' Everyone is even.' : ''}`;
      copy.hidden = !moves.length; words = [`The trip cost ${rs(total)}, ${same ? '' : 'about '}${rs(Math.round(total / people.length))} each.`, ...moves.map(([d, g, a]) => `${people[d].name} pays ${people[g].name} ${rs(a)}`), '', `${location.origin}${location.pathname}`].join('\n');
    }
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(words); says.textContent = 'Copied'; } catch { window.prompt('Copy this', words); } setTimeout(() => { says.textContent = label; }, 2000); });
    work();
  }
})();
