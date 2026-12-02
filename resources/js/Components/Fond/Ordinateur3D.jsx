import React, { useEffect, useRef } from 'react';
import './ordinateur-3d.css';

/*
 * Ordinateur portable ouvert, en vraie 3D CSS (couvercle + base + clavier), sans image ni bibliothèque.
 * Au chargement : il apparaît fermé (logo sur le capot), s'ouvre, l'écran affiche « MR DIM'S DEV », puis l'éditeur
 * et le code s'écrivent ligne par ligne. À l'écran : un éditeur de code (Laravel) et un terminal. Il passe du flou au net,
 * reste en opacité réduite et se balance très lentement. On peut le manipuler à la souris :
 * glisser = tourner (avec élan), Maj + glisser = déplacer, double-clic = remettre en place.
 * destination (sélecteur, facultatif) : au scroll, le PC se referme, descend se placer à droite de cet élément, puis se rouvre.
 * Le parent doit être en position relative.
 * Toutes les tailles sont en em : la taille de police de .pc3d règle la taille de l'ordinateur.
 */
const CODE = [
    [['m', 'Route'], ['p', '::'], ['f', 'post'], ['p', "('"], ['s', '/paiement'], ['p', "', ["], ['m', 'PaiementController'], ['p', '::class, '], ['s', "'store'"], ['p', ']);']],
    [],
    [['k', 'public function '], ['f', 'store'], ['p', '('], ['m', 'Request '], ['v', '$request'], ['p', ')']],
    [['p', '{']],
    [['i', ''], ['v', '$paiement'], ['p', ' = '], ['m', 'MobileMoney'], ['p', '::'], ['f', 'charger'], ['p', '(']],
    [['i', ''], ['i', ''], ['a', 'montant: '], ['v', '$request'], ['p', '->'], ['f', 'montant'], ['p', ',']],
    [['i', ''], ['i', ''], ['a', 'numero: '], ['v', '$request'], ['p', '->'], ['f', 'telephone'], ['p', ',']],
    [['i', ''], ['p', ');']],
    [],
    [['i', ''], ['k', 'return '], ['f', 'back'], ['p', '()->'], ['f', 'with'], ['p', "("], ['s', "'statut'"], ['p', ', '], ['s', "'Paiement confirmé'"], ['p', ');']],
    [['p', '}']],
];

const TOUCHES = [14, 14, 13, 12, 10];

const borne = (v, a, b) => Math.min(b, Math.max(a, v));

export default function Ordinateur3D({ className = '', lang = 'fr', destination = null }) {
    const ref = useRef(null);
    const scene = useRef(null);

    useEffect(() => {
        const el = ref.current, sc = scene.current;
        if (!el || !sc) return undefined;
        const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const repos = { rx: -16, ry: -30 };
        const s = { rx: repos.rx, ry: repos.ry, vx: 0, vy: 0, tx: 0, ty: 0, touche: false, prise: null };
        let image, avant = performance.now();

        // voyage au scroll : se fermer, descendre à droite de `destination`, se rouvrir
        const couvercle = el.querySelector('.pc3d-couvercle');
        const cible = destination ? document.querySelector(destination) : null;
        const oBase = parseFloat(getComputedStyle(el).getPropertyValue('--o')) || 0.5;
        const doux = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
        // position du PC dans son parent (le hero, qui peut rester collé à l'écran) : tout se calcule à l'écran
        let decal = null;
        const mesurerDecal = () => {
            const avantT = el.style.transform; el.style.transform = 'none';
            const r = el.getBoundingClientRect(), h = el.offsetParent.getBoundingClientRect();
            decal = { x: r.left + r.width / 2 - h.left, y: r.top + r.height / 2 - h.top };
            el.style.transform = avantT;
        };
        const voyager = () => {
            if (!cible || !el.classList.contains('ouvert') || el.offsetParent === null) return;
            if (!decal) mesurerDecal();
            const h = el.offsetParent.getBoundingClientRect(), d = cible.getBoundingClientRect();
            const origine = { x: h.left + decal.x, y: h.top + decal.y };
            const fin = { x: d.right - d.width * 0.2, y: d.top + d.height * 0.5 };
            const s0 = innerHeight * 0.12, s1 = Math.max(s0 + 200, d.top + window.scrollY + d.height * 0.5 - innerHeight * 0.5);
            const p = borne((window.scrollY - s0) / (s1 - s0), 0, 1);
            const va = doux(borne((p - 0.12) / 0.72, 0, 1));                      // déplacement
            const ferme = doux(borne(p / 0.22, 0, 1)) * (1 - doux(borne((p - 0.84) / 0.16, 0, 1)));   // 0 ouvert → 1 fermé → 0
            el.style.transform = va > 0 ? `translate(${((fin.x - origine.x) * va).toFixed(1)}px, ${((fin.y - origine.y) * va).toFixed(1)}px) scale(${(1 - 0.46 * va).toFixed(3)})` : '';
            const enRoute = Math.sin(Math.PI * va);                                 // s'estompe pendant la traversée
            el.style.setProperty('--o', ((oBase + (0.9 - oBase) * va) * (1 - 0.7 * enRoute)).toFixed(3));
            if (couvercle) couvercle.style.transform = `rotateX(${(14 + (-86 - 14) * ferme).toFixed(2)}deg)`;
        };
        const surRedim = () => { decal = null; };
        window.addEventListener('resize', surRedim);

        // une seule boucle : balancement au repos, élan après un lancer, position pendant la prise
        const tic = (t) => {
            const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
            if (!s.prise) {
                if (s.touche) { s.ry += s.vy * dt; s.rx += s.vx * dt; const f = Math.exp(-3.2 * dt); s.vx *= f; s.vy *= f; }
                else if (!calme) { s.ry = repos.ry + Math.sin(t / 2300) * 3.5; s.rx = repos.rx + Math.sin(t / 3100) * 1.5; }
            }
            s.rx = borne(s.rx, -70, 28);
            sc.style.transform = `translate3d(${s.tx.toFixed(1)}px, ${s.ty.toFixed(1)}px, 0) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
            voyager();
            image = requestAnimationFrame(tic);
        };
        image = requestAnimationFrame(tic);

        const prendre = (e) => {
            if (e.button !== 0) return;
            el.setPointerCapture(e.pointerId);
            s.prise = { x: e.clientX, y: e.clientY, t: performance.now() };
            s.touche = true; s.vx = 0; s.vy = 0;
            el.classList.add('saisi', 'manipule');
        };
        const bouger = (e) => {
            const p = s.prise;
            if (!p) return;
            const dx = e.clientX - p.x, dy = e.clientY - p.y, maintenant = performance.now(), d = Math.max(8, maintenant - p.t) / 1000;
            if (e.shiftKey) { s.tx += dx; s.ty += dy; s.vx = 0; s.vy = 0; }                       // Maj : déplacer
            else { s.ry += dx * 0.45; s.rx -= dy * 0.3; s.vy = (dx * 0.45) / d; s.vx = (-dy * 0.3) / d; }   // tourner
            p.x = e.clientX; p.y = e.clientY; p.t = maintenant;
        };
        const lacher = () => { s.prise = null; el.classList.remove('saisi'); };
        const recentrer = () => Object.assign(s, { rx: repos.rx, ry: repos.ry, vx: 0, vy: 0, tx: 0, ty: 0, touche: false });
        const pret = (e) => {
            if (e.animationName === 'pc3d-net') el.classList.add('pret');
            if (e.animationName === 'pc3d-ouvre') el.classList.add('ouvert');     // le couvercle est maintenant piloté au scroll
        };

        el.addEventListener('pointerdown', prendre);
        el.addEventListener('pointermove', bouger);
        el.addEventListener('pointerup', lacher);
        el.addEventListener('pointercancel', lacher);
        el.addEventListener('dblclick', recentrer);
        el.addEventListener('animationend', pret);
        return () => {
            cancelAnimationFrame(image);
            window.removeEventListener('resize', surRedim);
            el.style.transform = ''; el.style.removeProperty('--o');
            if (couvercle) couvercle.style.transform = '';
            el.removeEventListener('pointerdown', prendre);
            el.removeEventListener('pointermove', bouger);
            el.removeEventListener('pointerup', lacher);
            el.removeEventListener('pointercancel', lacher);
            el.removeEventListener('dblclick', recentrer);
            el.removeEventListener('animationend', pret);
        };
    }, [destination]);

    return (
        <div ref={ref} className={`pc3d ${className}`} aria-hidden="true">
            <span className="pc3d-aide">{lang === 'en' ? 'drag: rotate · shift: move · double-click: reset' : 'glisser : tourner · maj : déplacer · double-clic : recentrer'}</span>
            <div ref={scene} className="pc3d-scene">
                {/* couvercle */}
                <div className="pc3d-couvercle">
                    <div className="pc3d-dos"><span><b />MR DIM'S</span></div>
                    <div className="pc3d-face">
                    <div className="pc3d-ecran">
                        {/* écran de démarrage : logo puis barre de chargement, avant l'éditeur */}
                        <div className="pc3d-boot"><div><span><b />MR DIM'S <small>DEV</small></span><i /></div></div>
                        <div className="pc3d-barre"><i /><i /><i /><span>PaiementController.php</span></div>
                        <div className="pc3d-corps">
                            <div className="pc3d-arbre">
                                {['app', 'Http', 'Controllers', 'Models', 'routes', 'web.php', 'resources', 'tests'].map((n, i) => (
                                    <span key={n} style={{ paddingLeft: `${[0, 1, 2, 1, 0, 1, 0, 0][i] * 0.7}em` }}>{n}</span>
                                ))}
                            </div>
                            <div className="pc3d-code">
                                {CODE.map((ligne, i) => (
                                    <div key={i} className="pc3d-ligne" style={{ '--i': i }}>
                                        <b>{i + 1}</b>
                                        {ligne.map(([c, t], j) => (c === 'i' ? <span key={j} className="ind" /> : <span key={j} className={c}>{t}</span>))}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="pc3d-terminal">
                            <div><span className="s">$</span> php artisan test</div>
                            <div><span className="ok">✓</span> 42 tests réussis</div>
                            <div><span className="s">$</span> git push origin main<i className="curseur" /></div>
                        </div>
                    </div>
                    </div>
                </div>
                {/* base : clavier + pavé tactile, et sa tranche avant */}
                <div className="pc3d-base">
                    <div className="pc3d-dessus">
                        <div className="pc3d-clavier">
                            {TOUCHES.map((n, r) => (
                                <div key={r} className="rang">{Array.from({ length: n }, (_, k) => <i key={k} />)}</div>
                            ))}
                        </div>
                        <div className="pc3d-pave" />
                    </div>
                    <div className="pc3d-dessous" />
                    <div className="pc3d-tranche" />
                </div>
            </div>
        </div>
    );
}
