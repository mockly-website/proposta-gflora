(() => {
  const NUMERO = '393286662721';
  const $ = id => document.getElementById(id);
  const v = id => $(id).value.trim();
  const scelto = nome => document.querySelector(`[name=${nome}]:checked`)?.value || '';
  const righe = l => l.filter(Boolean).join('\n');

  // Il mazzo: quantità, prezzi e forme stanno nelle righe .fiore della pagina
  const righeFiori = [...document.querySelectorAll('.fiore')];
  const MAX = 24;
  const quanti = r => +r.querySelector('b').textContent;
  const totale = () => righeFiori.reduce((n, r) => n + quanti(r), 0);
  const elenco = () => righeFiori.filter(quanti).map(r => `${quanti(r)} ${quanti(r) > 1 ? r.dataset.tanti : r.dataset.uno}`).join(', ');

  function componi() {
    const lui = scelto('chi') === 'lui', n = totale();
    const costo = righeFiori.reduce((t, r) => t + quanti(r) * r.dataset.prezzo, 0);
    $('scelgo-io').hidden = lui;
    $('sceglie-lui').hidden = !lui;
    $('teste-gilberto').style.display = lui ? '' : 'none';
    $('teste').style.display = lui ? 'none' : '';
    $('cartellino').hidden = lui || !n;
    $('cartellino').firstElementChild.textContent = `${costo} €`;
    const conto = n ? `${n} ${n > 1 ? 'fiori' : 'fiore'}, ${costo} €` : 'Aggiungi i fiori che vuoi';
    if ($('conto').textContent !== conto) $('conto').textContent = conto;
    $('svuota').hidden = !n;
    for (const r of righeFiori) {
      r.classList.toggle('preso', quanti(r) > 0);
      r.querySelector('[data-passo="-1"]').disabled = !quanti(r);
      r.querySelector('[data-passo="1"]').disabled = n >= MAX;
    }
    // mescola i fiori e li dispone a cupola, dal centro verso fuori
    const resto = righeFiori.map(r => ({ r, q: quanti(r), usati: 0 }));
    const teste = [];
    for (let i = 0; i < n; i++) {
      const p = resto.filter(x => x.usati < x.q).sort((a, b) => (a.usati + .5) / a.q - (b.usati + .5) / b.q)[0];
      p.usati++;
      const raggio = n < 2 ? 0 : Math.min(98, 31 * Math.sqrt(n)) * Math.sqrt((i + .5) / n), ang = i * 2.39996;
      teste.push({ r: p.r, x: Math.cos(ang) * raggio * 1.08, y: -130 + Math.sin(ang) * raggio * .82, i });
    }
    const k = Math.max(.6, Math.min(1.2, 1.24 - n * .032));
    $('teste').innerHTML = teste.sort((a, b) => a.y - b.y).map(t =>
      `<use href="#${t.r.dataset.forma}" class="${t.r.dataset.tinta}" x="-50" y="-50" width="100" height="100" transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${(t.x * .25).toFixed(1)}) scale(${k.toFixed(2)})"/>`).join('');
  }

  const messaggi = {
    fiori: () => righe([
      'Buongiorno, vorrei mandare dei fiori.',
      scelto('chi') === 'lui' ? 'Fiori: li sceglie Gilberto' : elenco() && `Fiori: ${elenco()}`,
      scelto('chi') === 'lui' && v('spesa') && `Vorrei spendere: ${v('spesa')}`,
      v('per') && `Per: ${v('per')}`,
      v('dove') && `Consegna a: ${v('dove')}`,
      v('quando') && `Quando: ${v('quando')}`,
      v('testo') && `Sul biglietto: «${v('testo')}»`,
      v('firma') && `Firma: ${v('firma')}`
    ]),
    evento: () => righe([
      'Buongiorno, vorrei informazioni per allestire un evento.',
      v('occasione') && `Occasione: ${v('occasione')}`,
      v('data') && `Quando: ${v('data')}`,
      v('luogo') && `Dove: ${v('luogo')}`,
      v('idea') && `Mi serve: ${v('idea')}`,
      v('nome') && `Nome: ${v('nome')}`
    ])
  };

  function aggiorna() {
    componi();
    for (const k in messaggi) {
      document.querySelector(`[data-wa=${k}]`).href = `https://wa.me/${NUMERO}?text=${encodeURIComponent(messaggi[k]())}`;
      document.querySelector(`[data-esito=${k}]`).textContent = '';
    }
    const per = v('per'), testo = v('testo');
    const scrivi = (cosa, t) => document.querySelectorAll(`[data-b=${cosa}]`).forEach(e => { e.textContent = t; });
    scrivi('per', per ? `Per ${per}` : 'Per chi sono?');
    scrivi('testo', testo || 'Il tuo biglietto apparirà qui');
    scrivi('firma', v('firma'));
    document.querySelectorAll('.biglietto').forEach(b => b.classList.toggle('pieno', testo.length > 70));
    $('ripresa').hidden = !(per || testo);
    $('ripresa-testo').textContent = per ? `Il biglietto per ${per} è ancora da mandare?` : 'Il biglietto è ancora da mandare?';
  }

  for (const f of document.querySelectorAll('form')) {
    f.addEventListener('input', aggiorna);
    f.addEventListener('submit', e => e.preventDefault());
  }
  for (const b of document.querySelectorAll('[data-copia]')) {
    if (!navigator.clipboard) continue;
    b.hidden = false;
    b.addEventListener('click', async () => {
      const esito = document.querySelector(`[data-esito=${b.dataset.copia}]`);
      try {
        await navigator.clipboard.writeText(messaggi[b.dataset.copia]());
        esito.textContent = 'Messaggio copiato: incollalo dove vuoi.';
      } catch {
        esito.textContent = 'Il telefono non permette la copia: usa il pulsante di WhatsApp.';
      }
    });
  }
  for (const r of righeFiori) r.addEventListener('click', e => {
    const b = e.target.closest('[data-passo]');
    if (!b) return;
    r.querySelector('b').textContent = Math.max(0, quanti(r) + +b.dataset.passo);
    aggiorna();
    // un pulsante spento perde il fuoco: lo passa al vicino
    if (b.disabled) r.querySelector('[data-passo]:not(:disabled)')?.focus();
  });
  $('svuota').addEventListener('click', () => {
    righeFiori.forEach(r => { r.querySelector('b').textContent = 0; });
    aggiorna();
    righeFiori[0].querySelector('[data-passo="1"]').focus();
  });
  document.querySelectorAll('.frasi button').forEach(b => b.addEventListener('click', () => { $('testo').value = b.textContent; aggiorna(); }));
  aggiorna();

  // Menu da telefono
  const apri = document.querySelector('.apri'), menu = $('menu');
  const mostra = si => {
    menu.classList.toggle('aperto', si);
    apri.setAttribute('aria-expanded', si);
    apri.querySelector('span').textContent = si ? 'Chiudi' : 'Menu';
  };
  apri.addEventListener('click', () => { const si = !menu.classList.contains('aperto'); mostra(si); if (si) menu.querySelector('a').focus({ preventScroll: true }); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) mostra(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.testata')) mostra(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aperto')) { mostra(false); apri.focus(); } });

  // Orari (scheda Google, 22/12/2026), sempre sull'ora italiana
  const ORARI = { 0: [[540, 750]], 1: [[540, 720]], 2: [[540, 780], [1020, 1140]], 3: [[540, 780], [1020, 1140]], 4: [[540, 780], [1020, 1140]], 5: [[540, 780], [1020, 1140]], 6: [[540, 780]] };
  const FESTE = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const g = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
  const domaniFesta = FESTE.includes(new Date(Date.UTC(p.year, p.month - 1, +p.day + 1)).toISOString().slice(5, 10));
  const ora = p.hour * 60 + +p.minute;
  const hm = m => `${Math.floor(m / 60)}${m % 60 ? ':' + m % 60 : ''}`;
  const aperto = ORARI[g].find(([a, b]) => ora >= a && ora < b);
  const dopo = ORARI[g].find(([a]) => ora < a);
  document.querySelector(`[data-g="${g}"]`).classList.add('oggi');
  const stato = FESTE.includes(`${p.month}-${p.day}`) ? 'Oggi è festa: chiama prima di passare.'
    : aperto ? `Aperto ora, fino alle\u00a0${hm(aperto[1])}.`
    : dopo ? `Chiuso ora, apre alle\u00a0${hm(dopo[0])}.` : domaniFesta ? 'Chiuso ora. Domani è festa: chiama prima di passare.' : 'Chiuso ora, riapre domani alle\u00a09.';
  document.querySelectorAll('[data-stato]').forEach(e => { e.textContent = stato; e.hidden = false; });
  if (`${p.year}-${p.month}-${p.day}` > '2026-12-24') $('avviso').hidden = true;

  // Voce del menu corrente
  const voci = [...document.querySelectorAll('.menu a[href^="#"]')];
  const oss = new IntersectionObserver(es => es.forEach(e => {
    const a = voci.find(x => x.hash === '#' + e.target.id);
    if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section').forEach(s => oss.observe(s));
})();
