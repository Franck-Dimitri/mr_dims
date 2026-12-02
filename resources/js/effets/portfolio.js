import { clamp, lerp, part, damp, ease, reduit, chaqueImage, suivre } from './outils';

const attendre = (ms, minuteurs) => new Promise(r => minuteurs.add(setTimeout(r, ms)));

/* 0. Arrivée du hero : sur-titre → titre → mot accent → texte → boutons ; un clic ou une touche termine */
export function arrivee(el) {
  document.documentElement.classList.remove('avant-arrivee');
  if (reduit()) return () => {};
  const OUT = 'cubic-bezier(.22,1,.36,1)';
  const anims = [...el.querySelectorAll('[data-in]')].map(n => n.animate(
    n.dataset.in === 'surgit' ? [{ transform: 'translateY(108%)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
    { duration: n.dataset.in === 'surgit' ? 820 : 600, delay: +n.dataset.at || 0, easing: OUT, fill: 'backwards' }));
  const finir = () => anims.forEach(a => a.finish());
  const t = setTimeout(() => { addEventListener('keydown', finir, { once: true }); addEventListener('pointerdown', finir, { once: true }); }, 150);
  return () => { clearTimeout(t); removeEventListener('keydown', finir); removeEventListener('pointerdown', finir); anims.forEach(a => a.cancel()); };
}

/* 1. Viseur : crochets qui se referment, terminal qui tape, aperçus qui se succèdent */
export function viseur(el, { pause = 3400, vitesse = 24 } = {}) {
  const crochets = [...el.querySelectorAll('.crochet')], term = el.querySelector('.terminal');
  const imgs = [...el.querySelectorAll('.apercu')], legende = el.querySelector('.legende');
  const lignes = JSON.parse(el.dataset.lignes || '[]');
  imgs.forEach(im => im.addEventListener('error', () => { im.dataset.ko = '1'; }, { once: true }));
  if (reduit()) return () => {};
  el.classList.add('anime');
  const minuteurs = new Set(); let fini = false, ecart = 150, cible = 150, i = -1, visible = true;
  const arrets = [chaqueImage(dt => {
    ecart = damp(ecart, cible, 7, dt);
    el.style.setProperty('--ecart', ecart.toFixed(2) + 'px');
    el.style.setProperty('--o', clamp((150 - ecart) / 80).toFixed(3));
  })];
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
  const serrer = () => { cible = 4; minuteurs.add(setTimeout(() => { cible = 16; }, 200)); };
  const montrer = n => {
    const avant = imgs.find(im => im.classList.contains('vu'));
    if (avant) { avant.classList.replace('vu', 'avant'); minuteurs.add(setTimeout(() => avant.classList.remove('avant'), 800)); }
    imgs[n].classList.add('vu'); legende.textContent = imgs[n].dataset.titre || imgs[n].alt; term.classList.add('cache'); serrer();
  };
  const suivant = () => { const ok = imgs.map((im, k) => k).filter(k => !imgs[k].dataset.ko); if (!ok.length) return; i = ok[(ok.indexOf(i) + 1) % ok.length]; montrer(i); };
  (async () => {
    await attendre(300, minuteurs); if (fini) return; cible = 16;                     // les crochets entrent
    await attendre(500, minuteurs);
    for (const l of lignes) {                                                        // les commandes se tapent, les réponses s'affichent d'un coup
      const ligne = document.createElement('div'); term.append(ligne);
      if (!l.startsWith('$')) { ligne.textContent = l; await attendre(200, minuteurs); continue; }
      for (const ch of l) { if (fini) return; ligne.textContent += ch; await attendre(vitesse, minuteurs); }
      await attendre(260, minuteurs);
    }
    if (fini) return; suivant();
    const boucle = () => minuteurs.add(setTimeout(() => { if (fini) return; if (visible && !document.hidden && !el.matches(':hover, :focus-within')) suivant(); boucle(); }, pause));
    boucle();
  })();
  return () => { fini = true; minuteurs.forEach(clearTimeout); io.disconnect(); arrets.forEach(f => f()); el.classList.remove('anime'); term.replaceChildren(); term.classList.remove('cache'); imgs.forEach(im => im.classList.remove('vu', 'avant')); };
}

/* 2. Fenêtre de projet : la capture longue défile dans la vitre au rythme de la page */
export function fenetre(el) {
  if (reduit()) return () => {};
  const vitre = el.querySelector('.vitre'), img = vitre?.querySelector('img');
  if (!img) return () => {};                                                         // projet sans capture : maquette fixe
  const stop = suivre(el, p => {
    const course = Math.max(0, img.offsetHeight - vitre.clientHeight);
    img.style.transform = `translateY(${(-course * ease.inOut(part(p, .15, .85))).toFixed(1)}px)`;
  }, { mode: 'traverse', lambda: 8 });
  return () => { stop(); img.style.transform = ''; };
}

/* 3. Calendrier de contributions (données réelles : [[aaaa-mm-jj, n], …] dans l'ordre) */
export function calendrier(el, jours) {
  const non0 = jours.map(j => j[1]).filter(Boolean).sort((a, b) => a - b);
  const seuil = q => non0[Math.floor(q * (non0.length - 1))] ?? 1;
  const s = [seuil(.25), seuil(.5), seuil(.75)];
  const niveau = n => (n === 0 ? 0 : n <= s[0] ? 1 : n <= s[1] ? 2 : n <= s[2] ? 3 : 4);
  const decal = new Date(jours[0][0] + 'T12:00:00').getDay();                        // 0 = dimanche, première ligne
  const fmt = new Intl.DateTimeFormat(document.documentElement.lang || 'fr', { day: 'numeric', month: 'long' });
  const cases = [...Array(decal)].map(() => Object.assign(document.createElement('i'), { className: 'vide' }));
  jours.forEach(([d, n]) => { const c = document.createElement('i'); c.dataset.n = niveau(n); c.title = `${n} contribution${n > 1 ? 's' : ''}, ${fmt.format(new Date(d + 'T12:00:00'))}`; cases.push(c); });
  cases.forEach((c, k) => c.style.setProperty('--d', (Math.floor(k / 7) * 9 + (k % 7) * 14) + 'ms'));
  el.replaceChildren(...cases);
  el.scrollLeft = el.scrollWidth;                                                    // au téléphone : les semaines récentes
  if (reduit()) { el.classList.add('vu'); return () => {}; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('vu'); io.disconnect(); } }, { threshold: .3 });
  io.observe(el);
  return () => { io.disconnect(); el.replaceChildren(); el.classList.remove('vu'); };
}

/* 4. Assistant : questions prêtes, réponse écrite mot à mot, cartes de projets en éventail */
export function assistant(el, reponses) {
  const vue = el.querySelector('.reponse-vue'), lue = el.querySelector('.reponse-lue'), cartes = el.querySelector('.cartes');
  const minuteurs = new Set(); let jeton = 0;
  const repondre = async cle => {
    const r = reponses[cle]; if (!r) return; const n = ++jeton;
    el.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === cle));
    lue.textContent = r.texte;                                                       // lecteur d'écran : une seule annonce
    cartes.classList.remove('vu'); vue.textContent = '';
    const mots = r.texte.split(' ');
    for (const [k, m] of mots.entries()) { if (n !== jeton) return; vue.textContent += (k ? ' ' : '') + m; if (!reduit()) await attendre(36, minuteurs); }
    cartes.replaceChildren(...(r.cartes || []).map((c, k) => {
      const a = Object.assign(document.createElement('a'), { href: c.lien, className: 'carte' }); a.style.setProperty('--k', k);
      a.append(Object.assign(document.createElement('img'), { src: c.image, alt: '', loading: 'lazy' }), Object.assign(document.createElement('span'), { textContent: c.titre }));
      return a;
    }));
    requestAnimationFrame(() => requestAnimationFrame(() => n === jeton && cartes.classList.add('vu')));
  };
  const surClic = e => { const b = e.target.closest('[data-q]'); if (b) repondre(b.dataset.q); };
  el.addEventListener('click', surClic);
  return () => { jeton++; minuteurs.forEach(clearTimeout); el.removeEventListener('click', surClic); };
}

/* 5. Mot en filigrane qui glisse au passage de la section */
export function filigrane(el) {
  if (reduit()) return () => {};
  const stop = suivre(el.parentElement, p => { el.style.transform = `translateX(${lerp(8, -8, p).toFixed(2)}%)`; }, { mode: 'traverse', lambda: 6 });
  return () => { stop(); el.style.transform = ''; };
}

/* 6. Crochets qui se referment sur un titre (bande contact) */
export function encadrer(el) {
  if (reduit()) return () => {};
  const stop = suivre(el, p => el.style.setProperty('--e', (1 - ease.out(part(p, .15, .45))).toFixed(3)), { mode: 'traverse', lambda: 8 });
  return () => { stop(); el.style.removeProperty('--e'); };
}

/* 7. Pied de page révélé : le grand mot-marque se remplit pendant que la page le découvre */
export function piedRevele(pied, main) {
  if (reduit()) return () => {};
  const mot = pied.querySelector('.marque-geante'); if (!mot) return () => {};
  return chaqueImage(() => {
    const bas = main.getBoundingClientRect().bottom; if (bas > innerHeight * 2) return;
    mot.style.setProperty('--p', clamp((innerHeight - bas) / pied.offsetHeight).toFixed(3));
  });
}
