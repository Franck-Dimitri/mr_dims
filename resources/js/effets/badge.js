import { clamp, lerp, chaqueImage, reduit } from './outils';

/*
 * Section « À propos » : photo de profil → badge suspendu.
 *  - Au départ (section qui arrive) : petite photo ronde en noir et blanc en haut à droite (.pf-avatar),
 *    le texte commence à gauche (décalé de toute la largeur de la colonne du badge).
 *  - Au scroll (p de 0 à 1, amorti) : la photo glisse et grandit jusqu'à l'emplacement de la photo du badge, retrouve
 *    ses couleurs et perd son arrondi ; le texte recule vers sa colonne de droite. À la fin, le badge et sa corde
 *    prennent le relais (fondu) et reçoivent une petite impulsion.
 *  - Le badge est un pendule : on le saisit et le balance à la souris (ou au doigt) ; un geste horizontal le fait
 *    tourner sur lui-même et peut le retourner (recto : photo, verso : mrdims.dev) ; double-clic = le retourner.
 * Petit écran : pas de photo ronde, le badge est à sa place. Mouvement réduit : badge immobile, retournable au double-clic.
 * Renvoie l'arrêt.
 */
export function badgeApropos(section) {
    const zone = section?.querySelector('.pf-badge-zone');
    const pendule = zone?.querySelector('.pf-pendule');
    const badge = zone?.querySelector('.pf-badge');
    const avatar = section?.querySelector('.pf-avatar');
    const texte = section?.querySelector('.pf-apropos-texte');
    const fente = badge?.querySelector('.pf-badge-photo');
    if (!zone || !pendule || !badge) return () => {};

    const calme = reduit();
    const petit = window.matchMedia('(max-width: 899px)');
    const s = { th: 0, w: 0, psi: 0, vpsi: 0, prise: null, p: null, actif: false, impulsion: false };
    const ancre = () => { const r = zone.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };

    // saisie du badge : l'angle suit la souris autour de l'ancre ; la vitesse horizontale le fait tourner sur lui-même
    const prendre = (e) => {
        if (!s.actif) return;
        badge.setPointerCapture(e.pointerId);
        s.prise = { x: e.clientX, t: performance.now() };
        badge.classList.add('saisi');
    };
    const bouger = (e) => {
        if (!s.prise) return;
        const a = ancre(), maintenant = performance.now(), dt = Math.max(0.008, (maintenant - s.prise.t) / 1000);
        const cible = clamp(Math.atan2(-(e.clientX - a.x), Math.max(40, e.clientY - a.y)), -1.15, 1.15);
        s.w = (cible - s.th) / dt * 0.6; s.th = cible;
        if (!calme) s.vpsi += ((e.clientX - s.prise.x) / dt) * 0.05;               // pichenette horizontale : rotation
        s.prise.x = e.clientX; s.prise.t = maintenant;
    };
    const lacher = () => { s.prise = null; badge.classList.remove('saisi'); };
    const retourner = () => { s.vpsi += 0; s.psi += 180; if (calme) badge.style.transform = `rotateY(${s.psi}deg)`; };
    badge.addEventListener('pointerdown', prendre);
    badge.addEventListener('pointermove', bouger);
    badge.addEventListener('pointerup', lacher);
    badge.addEventListener('pointercancel', lacher);
    badge.addEventListener('dblclick', retourner);

    if (calme) {
        section.classList.add('badge-pret'); s.actif = true;
        return () => {
            section.classList.remove('badge-pret'); badge.style.transform = '';
            ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'dblclick'].forEach((n, i) => badge.removeEventListener(n, [prendre, bouger, lacher, lacher, retourner][i]));
        };
    }

    const doux = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    let avant = performance.now();
    const stop = chaqueImage(() => {
        const t = performance.now(), dt = Math.min(0.033, (t - avant) / 1000); avant = t;
        const r = section.getBoundingClientRect(), vh = innerHeight;
        if (r.bottom < -300 || r.top > vh + 300) return;

        // 1. du profil au badge
        const brut = petit.matches ? 1 : clamp((vh * 0.72 - r.top) / (vh * 0.55));
        s.p = s.p === null ? brut : s.p + (brut - s.p) * (1 - Math.exp(-7 * dt));
        // le texte part un peu avant la photo, pour qu'ils ne se croisent pas
        const pt = doux(clamp(s.p / 0.7)), p = doux(clamp((s.p - 0.22) / 0.78));
        const zr = zone.getBoundingClientRect();
        if (texte) texte.style.transform = petit.matches ? '' : `translateX(${(-(zr.width + 72) * (1 - pt)).toFixed(1)}px)`;
        if (avatar && fente && !petit.matches) {
            // emplacement de la photo du badge au repos (le badge est immobile tant que p < 1)
            const fr = fente.getBoundingClientRect();
            const debut = { x: r.width - 40 - 104, y: 22, d: 104 };
            const fin = { x: fr.left - r.left, y: fr.top - r.top, d: fr.width };
            // trajet en L : d'abord vers la gauche, au-dessus du titre ; puis vers le bas, dans la colonne libérée par le texte
            const px = doux(clamp(p / 0.6)), py = doux(clamp((p - 0.4) / 0.6));
            avatar.style.transform = `translate(${lerp(debut.x, fin.x, px).toFixed(1)}px, ${lerp(debut.y, fin.y, py).toFixed(1)}px)`;
            avatar.style.width = avatar.style.height = `${lerp(debut.d, fin.d, py).toFixed(1)}px`;
            avatar.style.borderRadius = `${lerp(50, 0, clamp((p - 0.55) / 0.45)).toFixed(1)}%`;
            avatar.style.filter = `grayscale(${(1 - clamp((p - 0.4) / 0.6)).toFixed(3)})`;
            avatar.style.opacity = String(1 - clamp((p - 0.9) / 0.1));
        }
        const pret = petit.matches || s.p > 0.985;
        section.classList.toggle('badge-pret', pret);
        if (pret && !s.actif) { s.actif = true; if (!s.impulsion) { s.w = 1.6; s.impulsion = true; } }
        if (!pret && s.actif && !petit.matches) { s.actif = false; s.th = 0; s.w = 0; s.psi = Math.round(s.psi / 360) * 360; s.vpsi = 0; s.impulsion = false; }

        // 2. pendule (balancement) et rotation sur lui-même, seulement une fois le badge en place
        if (s.actif && !s.prise) {
            s.w += (-16 * Math.sin(s.th) - 1.4 * s.w) * dt;
            s.th += s.w * dt;
            const face = Math.round(s.psi / 180) * 180;                           // revient se poser sur une face
            s.vpsi += (-(s.psi - face) * 9 - 2.2 * s.vpsi) * dt;
            s.psi += s.vpsi * dt;
        }
        pendule.style.transform = `rotate(${(s.th * 180 / Math.PI).toFixed(2)}deg)`;
        badge.style.transform = `rotateY(${s.psi.toFixed(2)}deg)`;
    });

    return () => {
        stop();
        ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'dblclick'].forEach((n, i) => badge.removeEventListener(n, [prendre, bouger, lacher, lacher, retourner][i]));
        section.classList.remove('badge-pret');
        [pendule, badge, texte, avatar].forEach((n) => n && n.removeAttribute('style'));
    };
}
