import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { empreinte } from '@/effets/journal';
import { apparition } from '@/effets/apparition';
import { chaqueImage } from '@/effets/outils';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';

/* Liste des projets : journal façon « git log » (une ligne de commit par projet), filtres par technologie,
   capture qui flotte et suit la souris au survol d'une ligne. */

const stackDe = (tech) => {
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') { try { return JSON.parse(tech); } catch { return tech.split(',').map((s) => s.trim()); } }
    return [];
};
const couper = (titre = '') => { const [nom, ...reste] = titre.split(/\s[—–-]\s/); return [nom.trim(), reste.join(' — ').trim()]; };
const anneeDe = (p) => { const d = p.end_date || p.start_date || p.created_at; return d ? new Date(d).getFullYear() : ''; };

export default function Index({ projects = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const t = (fr, en) => (lang === 'en' ? en : fr);
    const racine = useRef(null);
    const apercu = useRef(null);
    const [filtre, setFiltre] = useState('tous');
    const [survol, setSurvol] = useState(null);

    const projets = useMemo(() => projects.map((p) => {
        const [nom, sous] = couper(p.title);
        return { ...p, nom, sous, stack: stackDe(p.tech_stack), annee: anneeDe(p), image: p.cover_image || (p.images && p.images[0]) || null };
    }), [projects]);

    // filtres : les technologies les plus présentes dans les projets
    const technos = useMemo(() => {
        const compte = {};
        projets.forEach((p) => p.stack.forEach((s) => { compte[s] = (compte[s] || 0) + 1; }));
        return Object.entries(compte).sort((a, b) => b[1] - a[1]).slice(0, 8);
    }, [projets]);
    const visibles = filtre === 'tous' ? projets : projets.filter((p) => p.stack.includes(filtre));

    useEffect(() => apparition(racine.current), [filtre]);

    // capture flottante : suit la souris, amortie, légèrement inclinée selon la vitesse
    useEffect(() => {
        const el = apercu.current;
        if (!el) return undefined;
        let cible = { x: innerWidth / 2, y: innerHeight / 2 }, pos = null, avant = performance.now();
        const bouger = (e) => { cible = { x: e.clientX, y: e.clientY }; };
        window.addEventListener('pointermove', bouger);
        const stop = chaqueImage(() => {
            const t0 = performance.now(), dt = Math.min(0.05, (t0 - avant) / 1000); avant = t0;
            if (!pos) pos = { ...cible };
            const f = 1 - Math.exp(-9 * dt), vx = (cible.x - pos.x) * f;
            pos.x += vx; pos.y += (cible.y - pos.y) * f;
            el.style.transform = `translate(${(pos.x + 28).toFixed(1)}px, ${(pos.y - el.offsetHeight / 2).toFixed(1)}px) rotate(${Math.max(-8, Math.min(8, vx * 0.4)).toFixed(2)}deg)`;
        });
        return () => { stop(); window.removeEventListener('pointermove', bouger); };
    }, []);

    return (
        <BlueprintLayout>
            <SEO
                title="Projets de Mr Dim's — Applications Laravel & React"
                description="Les réalisations de Mr Dim's (Franck Dimitri) : plateformes SaaS, e-commerce avec Mobile Money, outils DevOps et applications web Laravel et React en production."
                breadcrumbs={[{ name: 'Projets', path: '/projects' }]}
            />
            <div className="pf pf-pp" ref={racine}>
                <section className="pf-cadre" data-zone={t('Projets', 'Work')}>
                    <div className="pf-pp-tete">
                        <p className="mono" data-apparait>$ git log --all --oneline · {projets.length} {t('projets', 'projects')}</p>
                        <h1 data-apparait style={{ '--r': 1 }}>{t('Tout ce qui tourne en ', 'Everything running in ')}<span className="pf-script">production</span>.</h1>
                        <p className="chapo" data-apparait style={{ '--r': 2 }}>
                            {t('Plateformes SaaS, boutiques avec paiement Mobile Money, outils métier : chaque projet, de l’idée à la mise en ligne.',
                                'SaaS platforms, shops with Mobile Money payments, business tools: every project, from idea to launch.')}
                        </p>
                    </div>

                    <div className="pf-filtres" data-apparait style={{ '--r': 3 }} role="group" aria-label={t('Filtrer par technologie', 'Filter by technology')}>
                        <button type="button" className="mono" aria-pressed={filtre === 'tous'} onClick={() => setFiltre('tous')}>{t('Tous', 'All')}<small>{projets.length}</small></button>
                        {technos.map(([x, n]) => (
                            <button key={x} type="button" className="mono" aria-pressed={filtre === x} onClick={() => setFiltre(x)}>{x}<small>{n}</small></button>
                        ))}
                    </div>

                    <ul className="pf-log" onPointerLeave={() => setSurvol(null)}>
                        {visibles.map((p, i) => (
                            <li key={`${filtre}-${p.slug}`} data-apparait style={{ '--r': Math.min(i, 6) }}>
                                <Link href={`/projects/${p.slug}`} onPointerEnter={() => setSurvol(p)} onFocus={() => setSurvol(p)} onBlur={() => setSurvol(null)}>
                                    <span className="pf-log-noeud mono" aria-hidden="true">
                                        <i />
                                        <span>{empreinte(p.slug)}</span>
                                        <span>{p.annee}</span>
                                    </span>
                                    <div className="pf-log-titre">
                                        {p.image && <img className="pf-log-mini" src={p.image} alt="" loading="lazy" />}
                                        <strong className="notranslate" translate="no">{p.nom}</strong>
                                        {p.sous && <span className="sous">{p.sous}</span>}
                                        <ul className="pf-puces mono">{p.stack.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ul>
                                    </div>
                                    <span className="pf-log-fleche" aria-hidden="true">↗</span>
                                </Link>
                            </li>
                        ))}
                        {visibles.length === 0 && <li className="pf-log-vide mono">{t('Aucun projet pour ce filtre.', 'No project for this filter.')}</li>}
                    </ul>
                </section>

                {/* capture du projet survolé, qui suit la souris */}
                <div ref={apercu} className={`pf-apercu-flottant${survol?.image ? ' vu' : ''}`} aria-hidden="true">
                    {survol?.image && <img src={survol.image} alt="" />}
                </div>
            </div>
        </BlueprintLayout>
    );
}
