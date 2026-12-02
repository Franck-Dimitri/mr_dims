import { clamp, chaqueImage, reduit } from './outils';

/*
 * Journal de production (section Projets) : la ligne main se dessine au fil du scroll (--trace de 0 à 1),
 * chaque commit s'allume (.actif) quand il passe aux 60 % de la hauteur de l'écran, puis reste allumé ;
 * le commit qui occupe le milieu de l'écran devient le projet courant (.courant) : il s'agrandit et montre ses détails.
 * Renvoie l'arrêt qui défait tout.
 */
export function journal(el) {
    if (!el) return () => {};
    const commits = [...el.querySelectorAll('.pf-commit')];
    if (reduit()) {
        el.style.setProperty('--trace', '1');
        commits.forEach((c) => c.classList.add('actif', 'courant'));   // tout ouvert, sans mouvement
        return () => {};
    }
    let courant = null;
    const stop = chaqueImage(() => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
        el.style.setProperty('--trace', clamp((innerHeight * 0.6 - r.top) / r.height).toFixed(4));
        const milieu = innerHeight / 2;
        const ici = commits.find((c) => { const b = c.getBoundingClientRect(); return b.top <= milieu && b.bottom > milieu; }) || null;
        if (ici !== courant) { courant?.classList.remove('courant'); ici?.classList.add('courant'); courant = ici; }
    });
    const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('actif'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40% 0px' });
    commits.forEach((c) => io.observe(c));
    return () => { stop(); io.disconnect(); el.style.removeProperty('--trace'); commits.forEach((c) => c.classList.remove('actif', 'courant')); };
}

/** Empreinte courte et stable (7 caractères hexadécimaux) tirée d'un texte, pour l'étiquette de commit */
export const empreinte = (texte = '') => {
    let h = 2166136261;
    for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
};

/*
 * Pile de projets : la section est haute de (n + 0,6) écrans, la scène reste figée (sticky). Pour chaque carte,
 * g = position du scroll par rapport à elle :
 *   g < -0,5      : attend sous l'écran ;
 *   -0,5 → 0      : monte, encore petite (moitié de sa taille) ;
 *   0 → 0,6       : grandit jusqu'à occuper l'écran ; ses détails apparaissent à la fin ;
 *   au-delà de 1  : recule dans la pile (--d), plus petite et floue, pendant que les suivantes passent devant.
 * Variables posées sur chaque carte : --y (décalage vertical en %), --s (échelle), --d (profondeur), --od (détails).
 * Sur petit écran ou en mouvement réduit : simple liste.
 */
export function pile(el) {
    if (!el) return () => {};
    const cartes = [...el.querySelectorAll('.pf-carte')];
    const n = cartes.length;
    const compteur = el.querySelector('.pf-compteur-i');
    const petit = window.matchMedia('(max-width: 899px)');
    if (reduit()) { el.classList.add('statique'); return () => el.classList.remove('statique'); }
    const doux = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    let courant = -1;
    const stop = chaqueImage(() => {
        if (petit.matches) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const u = clamp(-r.top / Math.max(1, r.height - innerHeight)) * (n - 0.4);
        cartes.forEach((c, i) => {
            const g = u - i;
            let y, s;
            if (g < -0.5) { y = 105; s = 0.5; }
            else if (g < 0) { const t = doux((g + 0.5) / 0.5); y = 105 + (24 - 105) * t; s = 0.5; }
            else { const t = doux(clamp(g / 0.6)); y = 24 * (1 - t); s = 0.5 + 0.5 * t; }
            const d = Math.min(3, Math.max(0, g - 1));
            c.style.setProperty('--y', y.toFixed(2));
            c.style.setProperty('--s', s.toFixed(4));
            c.style.setProperty('--d', d.toFixed(4));
            c.style.setProperty('--od', clamp((g - 0.4) / 0.25).toFixed(3));
            c.style.visibility = g < -0.5 || d >= 2.999 ? 'hidden' : 'visible';
            c.style.zIndex = String(i + 1);                                       // la suivante passe par-dessus
        });
        const k = Math.max(0, Math.min(n - 1, Math.floor(u + 0.2)));
        if (k !== courant) {
            courant = k;
            cartes.forEach((c, i) => c.classList.toggle('courant', i === k));
            if (compteur) compteur.textContent = String(k + 1).padStart(2, '0');
        }
    });
    return () => { stop(); cartes.forEach((c) => { c.removeAttribute('style'); c.classList.remove('courant'); }); };
}

/*
 * Galerie en zigzag (section Projets) : les projets alternent gauche / droite et chacun chevauche le bas du précédent.
 * Au scroll, un projet qui entre arrive décalé (plus bas et vers son côté) puis glisse jusqu'à sa place, par-dessus
 * le précédent : --py et --px vont de leur décalage à 0 pendant que le projet monte du bas de l'écran à 45 % de sa
 * hauteur. Mouvement amorti (pas d'à-coups). data-cote = -1 (gauche) ou 1 (droite). Renvoie l'arrêt.
 */
export function galerie(el) {
    if (!el) return () => {};
    const cadres = [...el.querySelectorAll('.pf-flottant')];
    if (reduit()) { cadres.forEach((c) => c.classList.add('vu')); return () => {}; }
    const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    cadres.forEach((c) => io.observe(c));
    const petit = window.matchMedia('(max-width: 899px)');
    const etats = cadres.map((c) => ({ c, cote: Number(c.dataset.cote || 0), y: null, x: null }));

    // branches git dessinées dans le <svg> de la galerie : main (gauche), feature (droite), un commit par projet
    const svg = el.querySelector('.pf-branches-galerie');
    const NS = 'http://www.w3.org/2000/svg';
    const cree = (nom, attrs) => { const n = document.createElementNS(NS, nom); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); svg?.append(n); return n; };
    const voieMain = svg && cree('path', { class: 'voie main', pathLength: 1 });
    const voieFeature = svg && cree('path', { class: 'voie feature', pathLength: 1 });
    const liens = svg ? etats.map(() => ({ trait: cree('path', { class: 'lien' }), noeud: cree('rect', { class: 'noeud', width: 10, height: 10 }), bout: cree('rect', { class: 'bout', width: 6, height: 6 }) })) : [];
    const etiquettes = svg ? [cree('text', { class: 'etiquette' }), cree('text', { class: 'etiquette' })] : [];
    if (etiquettes.length) { etiquettes[0].textContent = 'main'; etiquettes[1].textContent = 'feature'; }
    const doux = (t) => 1 - (1 - t) ** 3;
    let avant = performance.now();
    const stop = chaqueImage(() => {
        const t0 = performance.now(), dt = Math.min(0.05, (t0 - avant) / 1000); avant = t0;
        if (petit.matches) return;
        const haut = el.getBoundingClientRect().top;
        etats.forEach((s) => {
            const top = haut + s.c.offsetTop;                                       // place réelle, sans le décalage en cours
            if (top > innerHeight * 1.6 || top + s.c.offsetHeight < -innerHeight) return;
            const t = doux(clamp((innerHeight - top) / (innerHeight * 0.55)));      // 0 : entre par le bas ; 1 : posé
            const cy = (1 - t) * 220, cx = (1 - t) * 70 * s.cote;
            const f = 1 - Math.exp(-8 * dt);
            s.y = s.y === null ? cy : s.y + (cy - s.y) * f;
            s.x = s.x === null ? cx : s.x + (cx - s.x) * f;
            s.c.style.setProperty('--py', `${s.y.toFixed(1)}px`);
            s.c.style.setProperty('--px', `${s.x.toFixed(1)}px`);
        });
        if (svg) dessinerBranches(haut);
    });

    function dessinerBranches(haut) {
        const W = el.clientWidth, H = el.clientHeight;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const xL = W / 24, xR = W - W / 24;                                         // milieu de la 1re et de la 12e colonne
        voieMain.setAttribute('d', `M ${xL} 0 L ${xL} ${H}`);
        voieFeature.setAttribute('d', `M ${xL} 20 C ${xL} 90 ${xR} 50 ${xR} 130 L ${xR} ${H - 130} C ${xR} ${H - 50} ${xL} ${H - 90} ${xL} ${H - 20}`);
        const p = clamp((innerHeight * 0.75 - haut) / H);                         // les voies se dessinent au fil du scroll
        voieMain.style.strokeDashoffset = String(1 - p);
        voieFeature.style.strokeDashoffset = String(1 - clamp(p * 1.05));
        etiquettes[0].setAttribute('x', xL + 10); etiquettes[0].setAttribute('y', 14);
        etiquettes[1].setAttribute('x', xR - 10); etiquettes[1].setAttribute('y', 150);
        etats.forEach((s, i) => {
            const c = s.c, y = c.offsetTop + 46 + (s.y || 0);
            const voie = s.cote < 0 ? xL : xR;
            const bord = s.cote < 0 ? c.offsetLeft + (s.x || 0) : c.offsetLeft + c.offsetWidth + (s.x || 0);
            const { trait, noeud, bout } = liens[i];
            trait.setAttribute('d', `M ${voie} ${y} L ${bord} ${y}`);
            noeud.setAttribute('x', voie - 5); noeud.setAttribute('y', y - 5);
            bout.setAttribute('x', bord - 3); bout.setAttribute('y', y - 3);
            [trait, noeud, bout].forEach((n) => n.classList.toggle('vu', c.classList.contains('vu')));
        });
    }
    return () => { stop(); io.disconnect(); svg?.replaceChildren(); cadres.forEach((c) => { c.classList.remove('vu'); c.style.removeProperty('--py'); c.style.removeProperty('--px'); }); };
}
