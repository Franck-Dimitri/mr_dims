import React from 'react';

/* Éléments communs aux pages du blog. */

export const dateCourte = (d, en) => (d ? new Date(d).toLocaleDateString(en ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '');

/** Couverture d'un article, ou à défaut une couverture typographique (les premiers mots du titre). */
export default function Couverture({ article, className = '' }) {
    if (article.image) return <img className={className} src={article.image} alt="" loading="lazy" />;
    const mots = article.title.split(/\s+/).slice(0, 3).join(' ');
    return <span className={`pf-bl-sans ${className}`} aria-hidden="true"><b>{mots}</b><i className="mono">{article.slug}.md</i></span>;
}
