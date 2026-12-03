import React from 'react';
import { Link } from '@inertiajs/react';
import { CONDITIONS, formatPrice, isOnQuote, PROCESS } from '@/Pages/Services/shared';

/* Briques des pages Services : règle des prix (échelle logarithmique), ligne d'offre, méthode, conditions. */

// échelle commune des forfaits : 100 000 → 3 000 000 FCFA, logarithmique pour que les petits prix restent lisibles
const BAS = 100000, HAUT = 3000000;
const pos = (v) => Math.max(0, Math.min(100, ((Math.log(v) - Math.log(BAS)) / (Math.log(HAUT) - Math.log(BAS))) * 100));
const REPERES = [[100000, '100 k'], [250000, '250 k'], [500000, '500 k'], [1000000, '1 M'], [2000000, '2 M']];

export const estForfait = (s) => !s.price_unit;

/** Début et fin du segment de prix sur la règle (en %), et s'il reste ouvert à droite (sur devis). */
export function segment(s) {
    const min = Number(s.base_price), max = Number(s.price_max);
    if (!min) return null;
    return { a: pos(min), b: max ? pos(max) : 100, ouvert: !max };
}

/** Graduations de la règle, alignées sur les barres des lignes. */
export function Regle({ t }) {
    return (
        <div className="pf-regle mono" aria-hidden="true">
            <span className="pf-regle-titre">{t('FCFA, échelle log', 'FCFA, log scale')}</span>
            <div className="pf-regle-axe">
                {REPERES.map(([v, l]) => <span key={v} style={{ left: `${pos(v)}%` }}>{l}</span>)}
            </div>
        </div>
    );
}

/** Une offre : numéro, nom, public, prix ; au survol, le résumé se déplie et la barre de prix s'allume. */
export function LigneOffre({ s, i, t, en, regle = false }) {
    const seg = regle ? segment(s) : null;
    return (
        <li data-apparait style={{ '--r': Math.min(i, 5) }}>
            <Link href={`/services/${s.slug}`} className="pf-of">
                <span className="pf-of-num mono">{String(s.position || i + 1).padStart(2, '0')}</span>
                <div className="pf-of-corps">
                    <strong>{s.title}</strong>
                    {s.audience && <span className="pf-of-pour">{t('Pour', 'For')} · {s.audience}</span>}
                    {s.excerpt && <div className="pf-of-plus"><p>{s.excerpt}</p></div>}
                </div>
                <span className="pf-of-prix">
                    {formatPrice(s, en)}
                    {isOnQuote(s) && <small className="mono">{t('sur devis', 'on quote')}</small>}
                </span>
                <span className="pf-of-fleche" aria-hidden="true">↗</span>
                {seg && (
                    <span className={`pf-of-barre${seg.ouvert ? ' ouvert' : ''}`} style={{ '--a': `${seg.a}%`, '--b': `${seg.b}%` }} aria-hidden="true"><i /></span>
                )}
            </Link>
        </li>
    );
}

/** Méthode : une ligne qui se trace, quatre étapes posées dessus. */
export function Methode({ t, en, titre }) {
    return (
        <div className="pf-methode">
            <div className="pf-svc-tete" data-apparait>
                <p className="mono">{t('Méthode', 'Method')}</p>
                <h2>{titre || <>{t('Quatre étapes, ', 'Four steps, ')}<span className="pf-script">{t('zéro surprise', 'no surprises')}</span>.</>}</h2>
            </div>
            <ol data-anime>
                {PROCESS.map((p, i) => (
                    <li key={p.fr.title} style={{ '--r': i }}>
                        <i aria-hidden="true" />
                        <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                        <h3>{p[en ? 'en' : 'fr'].title}</h3>
                        <p>{p[en ? 'en' : 'fr'].text}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
}

/** Conditions communes à tous les devis. */
export function Conditions({ t, en, compact = false }) {
    if (compact) {
        return (
            <ul className="pf-cond-liste">
                {CONDITIONS.map((c) => <li key={c.fr.title}><strong>{c[en ? 'en' : 'fr'].title}</strong>{c[en ? 'en' : 'fr'].text}</li>)}
            </ul>
        );
    }
    return (
        <div className="pf-conditions">
            <div className="pf-svc-tete" data-apparait>
                <p className="mono">{t('Conditions', 'Terms')}</p>
                <h2>{t('Les mêmes règles sur chaque devis, ', 'The same rules on every quote, ')}<span className="pf-script">{t('écrites', 'written')}</span>.</h2>
            </div>
            <dl>
                {CONDITIONS.map((c, i) => (
                    <div key={c.fr.title} data-apparait style={{ '--r': i }}>
                        <dt>{c[en ? 'en' : 'fr'].title}</dt>
                        <dd>{c[en ? 'en' : 'fr'].text}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
