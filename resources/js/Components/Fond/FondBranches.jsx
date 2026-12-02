import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './fond-branches.css';

/*
 * Fond « branches git » : des voies fines qui partent de `main`, contournent le contenu et y reviennent fusionner.
 * Ni grille, ni points, ni carreaux : un graphe de branches dessiné à la taille réelle du conteneur.
 *
 * ancres (px, relatives au conteneur, toutes facultatives) :
 *   haut   → la branche « idée » court juste au-dessus (au-dessus du titre)
 *   bas    → `main` court juste en dessous (sous le titre)
 *   droite → la branche revient fusionner après ce point (fin du titre)
 * etiquettes : { idee, retours, main, version } — textes en mono à côté des voies.
 * Le conteneur parent doit être en position relative ; le fond se place dessous (z-index 0).
 */
const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const borne = (v, a, b) => Math.min(b, Math.max(a, v));

function geometrie(w, h, a = {}) {
    const mobile = w < 700;
    const dx = borne(w * 0.08, 64, 150);                                   // largeur d'un virage
    const yM = borne(a.bas ?? h * 0.64, h * 0.3, h - 40);                   // main
    const yB = borne(a.haut ?? h * 0.26, 24, yM - 60);                      // branche « idée »
    const x0 = -dx / 2;                                                    // la branche monte au ras du bord gauche, sans couper le texte
    const x1 = borne((a.droite ?? w * 0.72), w * 0.4, w - dx - (mobile ? 6 : 70));
    const fusion = x1 + dx;
    const virage = (xa, ya, yb) => `C ${xa + dx / 2} ${ya} ${xa + dx / 2} ${yb} ${xa + dx} ${yb}`;

    const main = `M 0 ${yM} L ${w} ${yM}`;
    const idee = `M ${x0} ${yM} ${virage(x0, yM, yB)} L ${x1} ${yB} ${virage(x1, yB, yM)}`;

    // « retours » : petite branche sous main, côté droit (le texte du bas reste à gauche)
    const yR = Math.min(h - 26, yM + Math.max(56, h * 0.13));
    const r0 = mobile ? w * 0.42 : Math.max(fusion - dx * 2.2, w * 0.5);
    const r1 = Math.min(w - dx - 24, r0 + dx + Math.max(90, w * 0.16));
    const retours = yR - yM > 40 ? `M ${r0} ${yM} ${virage(r0, yM, yR)} L ${r1} ${yR} ${virage(r1, yR, yM)}` : null;

    // voie lointaine, très pâle, en haut à droite
    const yL = yB - Math.max(46, h * 0.08);
    const l0 = Math.max(x0 + dx * 2, w * 0.46);
    const lointaine = yL > 18 && l0 + dx < x1 ? `M ${l0} ${yB} ${virage(l0, yB, yL)} L ${w} ${yL}` : null;

    const sur = (xa, xb, fr) => fr.map((f) => xa + (xb - xa) * f);
    const commits = [
        ...sur(x0 + dx, x1, mobile ? [0.3, 0.75] : [0.16, 0.48, 0.8]).map((x) => ({ x, y: yB })),
        ...[w * 0.09, w * 0.34].filter((x) => x < x1 - 20).map((x) => ({ x, y: yM, fort: true })),
        { x: fusion, y: yM, fusion: true },
        ...(fusion + 60 < w ? [{ x: fusion + (w - fusion) * 0.55, y: yM, fort: true }] : []),
        ...(retours ? [{ x: (r0 + dx + r1) / 2, y: yR }] : []),
        ...(lointaine ? sur(l0 + dx, w, [0.35, 0.75]).map((x) => ({ x, y: yL, pale: true })) : []),
    ].map((c) => ({ ...c, t: 0.35 + (c.x / w) * 1.1 }));

    return { w, h, yM, yB, yR, x0, dx, fusion, r0, l0, yL, main, idee, retours, lointaine, commits, mobile };
}

export default function FondBranches({ ancres, etiquettes = {}, className = '' }) {
    const ref = useRef(null);
    const [taille, setTaille] = useState(null);
    const [calme, setCalme] = useState(false);

    useIso(() => {
        const el = ref.current;
        if (!el) return undefined;
        setCalme(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const ro = new ResizeObserver(([e]) => {
            const { width, height } = e.contentRect;
            setTaille((t) => (t && t.w === Math.round(width) && t.h === Math.round(height) ? t : { w: Math.round(width), h: Math.round(height) }));
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const g = taille && taille.w > 0 ? geometrie(taille.w, taille.h, ancres || {}) : null;
    const { idee = 'idée', retours = 'retours', main = 'main', version = 'v1.0 · en ligne' } = etiquettes;

    return (
        <div ref={ref} className={`fond-branches ${className}`} aria-hidden="true">
            {g && (
                <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`}>
                    {g.lointaine && <path className="voie pale trace" d={g.lointaine} pathLength="1" style={{ '--t': '0.55s' }} />}
                    <path className="voie main trace" d={g.main} pathLength="1" style={{ '--t': '0s' }} />
                    <path className="voie trace" d={g.idee} pathLength="1" style={{ '--t': '0.2s' }} />
                    {g.retours && <path className="voie trace" d={g.retours} pathLength="1" style={{ '--t': '0.7s' }} />}

                    {g.commits.map((c, i) => (
                        <circle
                            key={i}
                            className={`commit${c.fusion ? ' fusion' : ''}${c.fort ? ' fort' : ''}${c.pale ? ' pale' : ''}`}
                            cx={c.x} cy={c.y} r={c.fusion ? 6 : 3.5}
                            style={{ '--t': `${c.fusion ? 1.45 : c.t}s` }}
                        />
                    ))}

                    <text className="etiquette" x={g.x0 + g.dx + 10} y={g.yB - 12} style={{ '--t': '0.6s' }}>{idee}</text>
                    <text className="etiquette" x={10} y={g.yM + 20} style={{ '--t': '0.3s' }}>{main}</text>
                    {g.retours && <text className="etiquette" x={g.r0 + g.dx + 10} y={g.yR + 20} style={{ '--t': '1s' }}>{retours}</text>}
                    {/* étiquette de version : à droite de la fusion, ou à gauche si le bord est trop près */}
                    <text className="etiquette accent" x={g.fusion + 130 < g.w ? g.fusion + 12 : g.fusion - 12} textAnchor={g.fusion + 130 < g.w ? 'start' : 'end'} y={g.yM - 14} style={{ '--t': '1.6s' }}>{version}</text>

                    {!calme && (
                        <g className="voyageurs">
                            {/* un commit voyage de « idée » jusqu'à la fusion, puis la fusion s'allume */}
                            <circle className="voyageur" r="4">
                                <animateMotion dur="7s" begin="2s" repeatCount="indefinite" path={g.idee} keyPoints="0;1;1" keyTimes="0;0.6;1" calcMode="linear" />
                                <animate attributeName="opacity" dur="7s" begin="2s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.04;0.58;0.62;1" />
                            </circle>
                            <circle className="onde" cx={g.fusion} cy={g.yM} r="6">
                                <animate attributeName="r" dur="7s" begin="2s" repeatCount="indefinite" values="6;6;22;22" keyTimes="0;0.6;0.82;1" />
                                <animate attributeName="opacity" dur="7s" begin="2s" repeatCount="indefinite" values="0;0.7;0;0" keyTimes="0;0.6;0.82;1" />
                            </circle>
                            {g.retours && (
                                <circle className="voyageur petit" r="3">
                                    <animateMotion dur="7s" begin="5.5s" repeatCount="indefinite" path={g.retours} keyPoints="0;1;1" keyTimes="0;0.45;1" calcMode="linear" />
                                    <animate attributeName="opacity" dur="7s" begin="5.5s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.04;0.43;0.47;1" />
                                </circle>
                            )}
                        </g>
                    )}
                </svg>
            )}
        </div>
    );
}
