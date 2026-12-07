import React, { useEffect, useRef, useState } from 'react';
import './ouverture.css';

/*
 * Ouverture de l'accueil, façon générique de film, toujours en sombre, une fois par visite :
 * 1. fond de lignes de code floues qui défilent, bandes noires qui s'écartent ;
 * 2. le bloc du logo descend jusqu'au centre, son pixel suit, puis le bloc s'agrandit et devient la photo ;
 * 3. « Je suis Mr Dim's Dev, développeur full stack » s'écrit à la machine ;
 * 4. une bande bleue traverse l'écran de droite à gauche et se resserre en bouton carré : « Découvrir mon univers » ;
 * 5. au clic, le rideau remonte et l'accueil apparaît.
 * Échap ou « Passer » terminent tout de suite. Sans animation (réglage système), on passe directement.
 */

const CLE = 'mrdims-ouverture';

const CODE = [
    "Route::get('/', [HomeController::class, 'index']);",
    'public function store(PaiementRequest $request)',
    "    $paiement = MobileMoney::initier($request->montant);",
    "    return Inertia::render('Accueil', compact('projets'));",
    'const [etat, setEtat] = useState(null);',
    "useEffect(() => apparition(racine.current), []);",
    'docker compose up -d --build',
    "git commit -m \"feat: paiement Orange Money\"",
    'SELECT * FROM commandes WHERE statut = \'payee\';',
    "export default function Boutique({ produits }) {",
    "    $this->notifier(new FactureEnvoyee($facture));",
    'php artisan migrate --force',
    "await fetch('/api/commandes', { method: 'POST' });",
    "<Route path=\"/projets/:slug\" element={<Projet />} />",
    'nginx -t && systemctl reload nginx',
    "Schema::create('abonnements', function (Blueprint $t) {",
    "const total = panier.reduce((s, p) => s + p.prix, 0);",
    'git push origin main',
];

export default function Ouverture({ lang = 'fr', onFin }) {
    const t = (fr, en) => (lang === 'en' ? en : fr);
    const [etat, setEtat] = useState('scene'); // scene → sortie → fini
    const [l1, setL1] = useState('');
    const [l2, setL2] = useState('');
    const bouton = useRef(null);
    const fin = useRef(false);
    const minuteurs = useRef([]);

    const ligne1 = t('Je suis Mr Dim’s Dev,', 'I am Mr Dim’s Dev,');
    const ligne2 = t('développeur full stack.', 'full stack developer.');

    const terminer = (immediat = false) => {
        if (fin.current) return;
        fin.current = true;
        minuteurs.current.forEach(clearTimeout);
        try { sessionStorage.setItem(CLE, '1'); } catch { /* navigation privée */ }
        const conclure = () => {
            setEtat('fini');
            document.documentElement.classList.remove('intro-active');
            onFin?.();
        };
        if (immediat) { conclure(); return; }
        setEtat('sortie');
        setTimeout(conclure, 1100);
    };

    useEffect(() => {
        let vue = false;
        try { vue = sessionStorage.getItem(CLE) === '1'; } catch { /* rien */ }
        if (vue || matchMedia('(prefers-reduced-motion: reduce)').matches) { terminer(true); return undefined; }
        document.documentElement.classList.add('intro-active');
        // texte tapé : un caractère toutes les 55 ms, petite pause entre les deux lignes
        const plus = (fn, ms) => minuteurs.current.push(setTimeout(fn, ms));
        const debut = 2700;
        [...ligne1].forEach((_, i) => plus(() => setL1(ligne1.slice(0, i + 1)), debut + i * 55));
        const debut2 = debut + ligne1.length * 55 + 320;
        [...ligne2].forEach((_, i) => plus(() => setL2(ligne2.slice(0, i + 1)), debut2 + i * 50));
        plus(() => bouton.current?.focus({ preventScroll: true, focusVisible: false }), debut2 + ligne2.length * 50 + 1700);
        const echap = (e) => { if (e.key === 'Escape') terminer(); };
        addEventListener('keydown', echap);
        return () => { removeEventListener('keydown', echap); minuteurs.current.forEach(clearTimeout); document.documentElement.classList.remove('intro-active'); };
    }, []);

    if (etat === 'fini') return null;
    const tapeL2 = l1.length === ligne1.length;

    return (
        <div className={`ouv ${etat === 'sortie' ? 'sortie' : ''}`} role="dialog" aria-modal="true" aria-label={t('Bienvenue sur le portfolio de Mr Dim’s', 'Welcome to Mr Dim’s portfolio')}>
            {/* fond : code flou qui défile, en deux colonnes à vitesses différentes */}
            <div className="ouv-code" aria-hidden="true">
                {[0, 1, 2].map((c) => (
                    <div key={c} className={`col c${c}`}>
                        {[...CODE, ...CODE].map((l, i) => <p key={i}>{CODE[(i + c * 5) % CODE.length]}</p>)}
                    </div>
                ))}
            </div>
            <div className="ouv-vignette" aria-hidden="true" />

            <div className="ouv-centre">
                {/* le logo qui descend, puis devient la photo */}
                <div className="ouv-logo" aria-hidden="true">
                    <i className="ouv-pixel" />
                    <div className="ouv-bloc">
                        <b>md</b>
                        <img src="/profile-2026.jpg" alt="" width="800" height="840" />
                    </div>
                </div>

                {/* le texte tapé */}
                <p className="ouv-titre" aria-label={`${ligne1} ${ligne2}`}>
                    <span aria-hidden="true">{l1}{!tapeL2 && l1 && <i className="ouv-curseur" />}</span>
                    <span aria-hidden="true" className="l2">{l2}{tapeL2 && <i className="ouv-curseur" />}</span>
                </p>
            </div>

            {/* la bande bleue qui traverse puis devient le bouton */}
            <div className="ouv-bas">
                <button ref={bouton} type="button" className="ouv-entrer" onClick={() => terminer()}>
                    <i className="ouv-entrer-pixel" aria-hidden="true" />
                    <span>{t('Découvrir mon univers', 'Discover my world')}</span>
                    <b aria-hidden="true">→</b>
                </button>
            </div>

            <span className="ouv-bande h" aria-hidden="true" /><span className="ouv-bande b" aria-hidden="true" />
            <button type="button" className="ouv-passer" onClick={() => terminer()}>{t('Passer', 'Skip')} · Échap</button>
        </div>
    );
}
