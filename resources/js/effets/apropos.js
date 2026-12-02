import { clamp, lerp, ease, chaqueImage, reduit } from './outils';

/*
 * Mouvement de la section « À propos » :
 *  - [data-anime] reçoit .vu en entrant à l'écran (photo dévoilée + balayage, titre mot à mot, chiffres, colonnes) ;
 *  - le titre est déjà découpé en mots dans le JSX (.mot, --m = rang du mot) ;
 *  - la présentation (mots déjà découpés dans le JSX) s'encre mot à mot au fil du scroll ;
 *  - la photo glisse et se recadre dans son cadre au scroll, et s'incline vers la souris ;
 *  - le compteur [data-compte] défile de 0 à sa valeur quand les chiffres apparaissent ;
 *  - les rangs du bandeau (.pf-defile-rang) avancent en sens opposés au scroll.
 * Renvoie l'arrêt qui défait tout (StrictMode, navigation Inertia).
 */
export function apropos(el) {
    if (!el) return () => {};
    if (reduit()) {
        el.querySelectorAll('[data-anime]').forEach((n) => n.classList.add('vu'));
        return () => el.querySelectorAll('[data-anime]').forEach((n) => n.classList.remove('vu'));
    }
    const chapo = el.querySelector('.pf-apropos-chapo');
    const photo = el.querySelector('.pf-portrait-cadre');
    const img = photo?.querySelector('img');
    const compteur = el.querySelector('[data-compte]');
    const rangs = [...el.querySelectorAll('.pf-defile-rang')];

    const motsChapo = chapo ? [...chapo.querySelectorAll('.mot')] : [];

    const compter = () => {
        if (!compteur) return;
        const fin = Number(compteur.dataset.compte), t0 = performance.now();
        const tic = (t) => { const k = clamp((t - t0) / 1300); compteur.textContent = String(Math.round(ease.out(k) * fin)); if (k < 1) requestAnimationFrame(tic); };
        compteur.textContent = '0';
        requestAnimationFrame(tic);
    };
    const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('vu');
        if (e.target.matches('.pf-faits')) compter();
        io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    el.querySelectorAll('[data-anime]').forEach((n) => io.observe(n));

    // inclinaison de la photo vers la souris (amortie)
    let vise = { x: 0, y: 0 };
    const incl = { x: 0, y: 0 };
    const surPhoto = (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = photo.getBoundingClientRect();
        vise = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    const horsPhoto = () => { vise = { x: 0, y: 0 }; };
    photo?.addEventListener('pointermove', surPhoto);
    photo?.addEventListener('pointerleave', horsPhoto);

    let avant = performance.now();
    const stop = chaqueImage(() => {
        const t = performance.now(), dt = Math.min(0.05, (t - avant) / 1000); avant = t;
        const r = el.getBoundingClientRect(), vh = innerHeight;
        if (r.bottom < -200 || r.top > vh + 200) return;
        if (photo && img) {
            const pr = photo.getBoundingClientRect();
            const p = clamp((vh - pr.top) / (vh + pr.height));
            img.style.transform = `translateY(${lerp(-7, 7, p).toFixed(2)}%) scale(${lerp(1.2, 1.05, p).toFixed(3)})`;
            const f = 1 - Math.exp(-6 * dt);
            incl.x += (vise.x - incl.x) * f; incl.y += (vise.y - incl.y) * f;
            photo.style.transform = `perspective(1000px) rotateY(${(incl.x * 7).toFixed(2)}deg) rotateX(${(-incl.y * 7).toFixed(2)}deg)`;
        }
        if (motsChapo.length) {
            const cr = chapo.getBoundingClientRect();
            const p = clamp((vh * 0.88 - cr.top) / (vh * 0.4 + cr.height * 0.6));
            motsChapo.forEach((m, i) => { m.style.opacity = lerp(0.16, 1, clamp(p * motsChapo.length - i)).toFixed(3); });
        }
        rangs.forEach((rg, i) => {
            const rr = rg.getBoundingClientRect();
            const p = clamp((vh - rr.top) / (vh + rr.height));
            rg.style.transform = `translateX(${(i % 2 ? lerp(-30, -6, p) : lerp(-6, -30, p)).toFixed(2)}%)`;
        });
    });

    return () => {
        stop(); io.disconnect();
        photo?.removeEventListener('pointermove', surPhoto);
        photo?.removeEventListener('pointerleave', horsPhoto);
        motsChapo.forEach((m) => { m.style.opacity = ''; });
        if (photo) photo.style.transform = '';
        if (img) img.style.transform = '';
        rangs.forEach((rg) => { rg.style.transform = ''; });
        el.querySelectorAll('[data-anime]').forEach((n) => n.classList.remove('vu'));
    };
}
