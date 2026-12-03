import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { apparition } from '@/effets/apparition';
import Couverture, { dateCourte } from '@/Components/Blog/Couverture';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';
import '../../../css/blog-pages.css';

/* Liste des articles : index à deux colonnes. À gauche les titres (date, temps de lecture, résumé de l'article actif) ;
   à droite une fenêtre collante qui montre la couverture de l'article survolé, ou de celui au centre de l'écran. */

export default function Index({ blogs = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);
    const [actif, setActif] = useState(0);
    const survol = useRef(false);

    useEffect(() => apparition(racine.current), []);

    // au scroll (et sur écran tactile), l'article actif est celui qui passe au centre de l'écran
    useEffect(() => {
        const lignes = [...(racine.current?.querySelectorAll('.pf-bl-ligne') || [])];
        const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
            if (e.isIntersecting && !survol.current) setActif(Number(e.target.dataset.i));
        }), { rootMargin: '-45% 0px -45% 0px' });
        lignes.forEach((l) => io.observe(l));
        return () => io.disconnect();
    }, [blogs.length]);

    const courant = blogs[actif];

    return (
        <BlueprintLayout>
            <SEO
                title="Blog de Mr Dim's — Développement web, Laravel et React"
                description="Articles de Mr Dim's (Franck Dimitri) sur le développement web, Laravel, React, l'architecture logicielle et la tech au Cameroun."
                breadcrumbs={[{ name: 'Blog', path: '/blog' }]}
            />
            <div className="pf pf-pp pf-bl" ref={racine}>
                <section className="pf-cadre" data-zone={t('Écrits', 'Writing')}>
                    <div className="pf-pp-tete">
                        <p className="mono" data-apparait>$ ls -lt ~/ecrits · {blogs.length} {t('articles', 'posts')}</p>
                        <h1 data-apparait style={{ '--r': 1 }}>{t('Ce que j’apprends, ', 'What I learn, ')}<span className="pf-script">{t('écrit', 'written')}</span> {t('en chemin.', 'along the way.')}</h1>
                        <p className="chapo" data-apparait style={{ '--r': 2 }}>
                            {t('Développement web, produits construits au Cameroun, entrepreneuriat tech : des retours d’expérience concrets, sans détour.',
                                'Web development, products built in Cameroon, tech entrepreneurship: concrete lessons, straight to the point.')}
                        </p>
                    </div>

                    {blogs.length > 0 ? (
                        <div className="pf-bl-index">
                            <ol className="pf-bl-liste" onPointerLeave={() => { survol.current = false; }}>
                                {blogs.map((b, i) => (
                                    <li key={b.id} data-apparait style={{ '--r': Math.min(i, 5) }}>
                                        <Link
                                            href={`/blog/${b.slug}`}
                                            data-i={i}
                                            className={`pf-bl-ligne${i === actif ? ' actif' : ''}`}
                                            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { survol.current = true; setActif(i); } }}
                                            onFocus={() => setActif(i)}
                                        >
                                            <span className="pf-bl-meta mono">
                                                <span>{String(blogs.length - i).padStart(2, '0')}</span>
                                                <span>{dateCourte(b.published_at, en)}</span>
                                                {b.minutes && <span>{b.minutes} min</span>}
                                            </span>
                                            <span className="pf-bl-titre">
                                                <span className="pf-bl-mini"><Couverture article={b} /></span>
                                                <strong>{b.title}</strong>
                                                {b.meta_description && <span className="pf-bl-plus"><span>{b.meta_description}</span></span>}
                                            </span>
                                            <span className="pf-bl-fleche" aria-hidden="true">↗</span>
                                        </Link>
                                    </li>
                                ))}
                            </ol>

                            {/* fenêtre collante : la couverture de l'article actif glisse à la place de la précédente */}
                            <aside className="pf-bl-fenetre" aria-hidden="true">
                                <div className="pf-bl-cadre">
                                    {blogs.map((b, i) => (
                                        <div key={b.id} className={`pf-bl-vue${i === actif ? ' actif' : ''}${i < actif ? ' avant' : ''}`}><Couverture article={b} /></div>
                                    ))}
                                </div>
                                {courant?.meta_description && <p key={courant.id} className="pf-bl-resume">{courant.meta_description}</p>}
                                {courant && (
                                    <p className="mono pf-bl-legende">
                                        <span>~/ecrits/{courant.slug.length > 30 ? `${courant.slug.slice(0, 30)}…` : courant.slug}.md</span>
                                        <span>{String(actif + 1).padStart(2, '0')} / {String(blogs.length).padStart(2, '0')}</span>
                                    </p>
                                )}
                            </aside>
                        </div>
                    ) : (
                        <p className="mono pf-log-vide">{t('Bientôt.', 'Coming soon.')}</p>
                    )}
                </section>
            </div>
        </BlueprintLayout>
    );
}
