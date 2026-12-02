export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** portion de p comprise entre a et b, ramenée à 0..1 : sert à découper une timeline de scroll */
export const part = (p, a, b) => clamp((p - a) / (b - a));
/** amortissement indépendant de la fréquence d'affichage (lambda 6 = doux, 12 = nerveux) */
export const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));
export const ease = { out: t => 1 - (1 - t) ** 3, inOut: t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), in: t => t ** 3 };
export const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Une seule boucle pour toute la page */
const abonnes = new Set(); let tourne = false, avant = 0;
function tic(t) { const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t; abonnes.forEach(f => f(dt, t / 1000)); if (abonnes.size) requestAnimationFrame(tic); else tourne = false; }
export function chaqueImage(f) { abonnes.add(f); if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(tic); } return () => abonnes.delete(f); }

/** Progression d'une section. 'epingle' : 0 quand son haut touche le haut de l'écran, 1 quand son bas touche le bas
 *  (section haute + enfant position:sticky). 'traverse' : 0 à l'entrée par le bas, 1 à la sortie par le haut. */
export function suivre(el, f, { mode = 'epingle', lambda = 9 } = {}) {
  let cur = null, prec = NaN; const net = reduit();
  return chaqueImage(dt => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -vh || r.top > 2 * vh) return;                       // hors de portée : rien à faire
    const t = mode === 'traverse' ? clamp((vh - r.top) / (vh + r.height)) : clamp(-r.top / Math.max(1, r.height - vh));
    cur = cur === null || net || !lambda ? t : damp(cur, t, lambda, dt);   // amorti : la molette ne saccade pas
    if (Math.abs(t - cur) < .0004) cur = t;
    if (cur !== prec) { prec = cur; f(cur); }
  });
}

/** Découpe un texte en mots <span class="mot"> ; renvoie [mots, défaire] — défaire() remet les nœuds d'origine */
export function decouperMots(el) {
  const mots = [], echanges = [];
  const marcher = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3 && c.textContent.trim()) {
      const morceaux = c.textContent.split(/(\s+)/).filter(Boolean).map(w => /^\s+$/.test(w) ? document.createTextNode(' ') : Object.assign(document.createElement('span'), { className: 'mot', textContent: w }));
      morceaux.forEach(m => m.nodeType === 1 && mots.push(m)); c.replaceWith(...morceaux); echanges.push([c, morceaux]);
    } else if (c.nodeType === 1) marcher(c);
  });
  marcher(el);
  return [mots, () => echanges.forEach(([c, m]) => { m[0].replaceWith(c); m.slice(1).forEach(x => x.remove()); })];
}

/** Découpe en lettres masquées, sans couper les mots ; le texte reste annoncé une fois. Renvoie [lettres, défaire]. */
export function decouperLettres(el) {
  const avantNoeuds = [...el.childNodes], texte = el.textContent, label = el.getAttribute('aria-label');
  el.setAttribute('aria-label', texte); el.textContent = ''; const lettres = [];
  texte.split(/(\s+)/).filter(Boolean).forEach(w => {
    if (/^\s+$/.test(w)) return el.append(' ');
    const mot = document.createElement('span'); mot.setAttribute('aria-hidden', 'true'); mot.style.cssText = 'display:inline-block;white-space:nowrap';
    [...w].forEach(ch => { const o = document.createElement('span'), i = document.createElement('span'); o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em'; i.style.display = 'inline-block'; i.textContent = ch; o.append(i); mot.append(o); lettres.push(i); });
    el.append(mot);
  });
  return [lettres, () => { el.replaceChildren(...avantNoeuds); label === null ? el.removeAttribute('aria-label') : el.setAttribute('aria-label', label); }];
}
