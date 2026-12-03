/*
 * Apparition douce au scroll : chaque élément [data-apparait] (ou [data-anime]) reçoit .vu en entrant à l'écran.
 * Le style vient de accueil-dev.css (.pf [data-apparait]). Renvoie l'arrêt.
 */
export function apparition(racine) {
    if (!racine) return () => {};
    const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    racine.querySelectorAll('[data-apparait],[data-anime]').forEach((n) => io.observe(n));
    return () => io.disconnect();
}
