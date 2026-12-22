(() => {
  const NUMERO = '393286662721';
  const $ = id => document.getElementById(id);
  const v = id => $(id).value.trim();
  const scelto = nome => document.querySelector(`[name=${nome}]:checked`)?.value || '';
  const righe = l => l.filter(Boolean).join('\n');

  const messaggi = {
    fiori: () => righe([
      'Buongiorno, vorrei mandare dei fiori.',
      v('per') && `Per: ${v('per')}`,
      v('dove') && `Consegna a: ${v('dove')}`,
      v('quando') && `Quando: ${v('quando')}`,
      scelto('colori') && `Colori: ${scelto('colori')}`,
      v('testo') && `Sul biglietto: «${v('testo')}»`,
      v('firma') && `Firma: ${v('firma')}`
    ]),
    matrimonio: () => righe([
      'Buongiorno, vorremmo informazioni per i fiori del nostro matrimonio.',
      document.querySelector('[name=serve]:checked') && `Ci serve: ${[...document.querySelectorAll('[name=serve]:checked')].map(i => i.value).join(', ')}`,
      scelto('proposta') && `Proposta: ${scelto('proposta')}`,
      v('data') && `Quando: ${v('data')}`,
      v('luogo') && `Dove: ${v('luogo')}`,
      v('nomi') && `Nomi: ${v('nomi')}`
    ])
  };

  function aggiorna() {
    for (const k in messaggi) {
      document.querySelector(`[data-wa=${k}]`).href = `https://wa.me/${NUMERO}?text=${encodeURIComponent(messaggi[k]())}`;
      document.querySelector(`[data-esito=${k}]`).textContent = '';
    }
    const per = v('per'), testo = v('testo');
    $('architrave').textContent = per ? `Per ${per}` : 'Per chi sono?';
    $('architrave').classList.toggle('lungo-nome', per.length > 14);
    $('b-testo').textContent = testo || 'Il tuo biglietto apparirà qui';
    $('b-firma').textContent = v('firma');
    $('biglietto').classList.toggle('pieno', testo.length > 70);
    $('ripresa').hidden = !(per || testo);
    $('ripresa-testo').textContent = per ? `Il biglietto per ${per} è ancora da mandare?` : 'Il biglietto è ancora da mandare?';
  }

  for (const f of document.querySelectorAll('.modulo')) {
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
  aggiorna();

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
    : aperto ? `Aperto ora, fino alle ${hm(aperto[1])}.`
    : dopo ? `Chiuso ora, apre alle ${hm(dopo[0])}.` : domaniFesta ? 'Chiuso ora. Domani è festa: chiama prima di passare.' : 'Chiuso ora, riapre domani alle 9.';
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
