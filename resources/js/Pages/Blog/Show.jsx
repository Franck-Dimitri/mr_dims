import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import Markdown, { slugify } from '@/Components/Home/Markdown';
import Couverture, { dateCourte } from '@/Components/Blog/Couverture';
import { apparition } from '@/effets/apparition';
import { chaqueImage, clamp } from '@/effets/outils';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';
import '../../../css/blog-pages.css';

/* Article : barre de lecture, en-tête (date, durée, auteur), couverture qui se dévoile, sommaire collant
   qui suit la lecture, partage, commentaires, articles suivants. */

export default function Show({ blog, recentBlogs = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);
    const texte = useRef(null);
    const barre = useRef(null);
    const [copie, setCopie] = useState(false);
    const [titreActif, setTitreActif] = useState(null);

    const contenu = blog.markdown_content || '';
    const mots = useMemo(() => contenu.trim().split(/\s+/).filter(Boolean).length, [contenu]);
    const minutes = Math.max(1, Math.round(mots / 200));
    const sommaire = useMemo(() => contenu.split('\n')
        .map((l) => l.match(/^#{1,2}\s+(.+)$/))
        .filter(Boolean)
        .map((m) => { const txt = m[1].replace(/[*_`]/g, '').trim(); return { txt, id: slugify(txt) }; }), [contenu]);

    useEffect(() => apparition(racine.current), [blog.slug]);

    // barre de lecture : avance avec le texte de l'article (pas avec toute la page)
    useEffect(() => chaqueImage(() => {
        const el = texte.current, b = barre.current;
        if (!el || !b) return;
        const r = el.getBoundingClientRect();
        b.style.transform = `scaleX(${clamp((innerHeight * 0.5 - r.top) / r.height).toFixed(4)})`;
    }), [blog.slug]);

    // sommaire : la section en cours de lecture est marquée
    useEffect(() => {
        if (!sommaire.length) return undefined;
        const io = new IntersectionObserver((entrees) => entrees.forEach((e) => e.isIntersecting && setTitreActif(e.target.id)), { rootMargin: '-20% 0px -70% 0px' });
        sommaire.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el); });
        return () => io.disconnect();
    }, [sommaire]);

    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({ name: '', email: '', content: '' });
    const envoyer = (e) => {
        e.preventDefault();
        post(route('blog.comment.store', blog.slug), { preserveScroll: true, onSuccess: () => reset() });
    };

    const partager = (ou) => {
        const url = window.location.href;
        const titre = encodeURIComponent(blog.title);
        if (ou === 'copier') {
            navigator.clipboard?.writeText(url);
            setCopie(true);
            setTimeout(() => setCopie(false), 2000);
            return;
        }
        const cibles = {
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
            x: `https://twitter.com/intent/tweet?text=${titre}&url=${encodeURIComponent(url)}`,
            whatsapp: `https://api.whatsapp.com/send?text=${titre}%20${encodeURIComponent(url)}`,
        };
        window.open(cibles[ou], '_blank', 'noopener');
    };

    const commentaires = blog.comments || [];

    return (
        <BlueprintLayout>
            <SEO
                type="article"
                title={blog.title}
                description={blog.meta_description || blog.title}
                image={blog.image}
                article={{ headline: blog.title, publishedTime: blog.published_at, modifiedTime: blog.updated_at, wordCount: mots }}
                breadcrumbs={[{ name: 'Blog', path: '/blog' }, { name: blog.title, path: `/blog/${blog.slug}` }]}
            />
            <div className="pf-art-progres" aria-hidden="true"><i ref={barre} /></div>

            <div className="pf pf-pp pf-bl pf-art" ref={racine}>
                <section className="pf-cadre" data-zone={t('Article', 'Post')}>
                    <div className="pf-pp-tete pf-art-tete">
                        <Link href="/blog" className="pf-pp-retour mono" data-apparait>← ls ~/ecrits</Link>
                        <p className="mono" data-apparait style={{ '--r': 1 }}>{dateCourte(blog.published_at, en)} · {minutes} min {t('de lecture', 'read')}</p>
                        <h1 data-apparait style={{ '--r': 2 }}>{blog.title}</h1>
                        {blog.meta_description && <p className="chapo" data-apparait style={{ '--r': 3 }}>{blog.meta_description}</p>}
                        <div className="pf-art-auteur" data-apparait style={{ '--r': 4 }}>
                            <img src="/profile-2026.jpg" alt="" width="44" height="44" />
                            <span>
                                <strong className="notranslate" translate="no">Franck Dimitri · Mr Dim’s</strong>
                                <span className="mono">{t('Ingénieur logiciel full stack · Yaoundé', 'Full stack software engineer · Yaoundé')}</span>
                            </span>
                        </div>
                    </div>

                    {blog.image && (
                        <figure className="pf-cas-capture pf-art-couverture" data-anime>
                            <div className="vue"><img src={blog.image} alt={blog.title} /></div>
                        </figure>
                    )}

                    <div className="pf-art-corps">
                        <aside className="pf-art-cote">
                            {sommaire.length > 0 && (
                                <nav className="pf-art-sommaire" aria-label={t('Sommaire', 'Contents')}>
                                    <p className="mono">{t('Sommaire', 'Contents')}</p>
                                    <ol>
                                        {sommaire.map((h, i) => (
                                            <li key={h.id} className={titreActif === h.id ? 'actif' : ''}>
                                                <a href={`#${h.id}`}><span className="mono">{String(i + 1).padStart(2, '0')}</span>{h.txt.replace(/^\d+[.)]\s*/, '')}</a>
                                            </li>
                                        ))}
                                    </ol>
                                </nav>
                            )}
                            <div className="pf-art-partage">
                                <p className="mono">{t('Partager', 'Share')}</p>
                                <div className="pf-filtres">
                                    {[['linkedin', 'LinkedIn'], ['x', 'X'], ['whatsapp', 'WhatsApp']].map(([k, n]) => (
                                        <button key={k} type="button" className="mono" onClick={() => partager(k)}>{n}</button>
                                    ))}
                                    <button type="button" className="mono" aria-pressed={copie} onClick={() => partager('copier')}>{copie ? t('Lien copié ✓', 'Link copied ✓') : t('Copier le lien', 'Copy link')}</button>
                                </div>
                            </div>
                        </aside>

                        <article className="pf-art-texte" ref={texte}>
                            <Markdown>{contenu}</Markdown>

                            <Link href="/about" className="pf-art-signature" data-apparait>
                                <img src="/profile-2026.jpg" alt="" width="64" height="64" />
                                <span>
                                    <span className="mono">{t('Écrit par', 'Written by')}</span>
                                    <strong className="notranslate" translate="no">Franck Dimitri, alias Mr Dim’s</strong>
                                    <span>{t('Je construis des applications web et des produits SaaS depuis Yaoundé. Mon parcours →', 'I build web apps and SaaS products from Yaoundé. My story →')}</span>
                                </span>
                            </Link>

                            {/* commentaires */}
                            <div className="pf-art-com" id="commentaires">
                                <h2>{t('Commentaires', 'Comments')} <span>({commentaires.length})</span></h2>
                                {commentaires.length > 0 && (
                                    <ul>
                                        {commentaires.map((c) => (
                                            <li key={c.id}>
                                                <p className="qui"><strong>{c.name}</strong><span className="mono">{dateCourte(c.created_at, en)}</span></p>
                                                <p>{c.content}</p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <form onSubmit={envoyer} className="pf-art-form">
                                    {recentlySuccessful && <p className="mono ok">{t('Commentaire publié ✓', 'Comment published ✓')}</p>}
                                    <div className="deux">
                                        <label>
                                            <span className="mono">{t('Nom', 'Name')}</span>
                                            <input type="text" required value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" />
                                            {errors.name && <em>{errors.name}</em>}
                                        </label>
                                        <label>
                                            <span className="mono">Email <small>{t('(non publié)', '(not published)')}</small></span>
                                            <input type="email" required value={data.email} onChange={(e) => setData('email', e.target.value)} autoComplete="email" />
                                            {errors.email && <em>{errors.email}</em>}
                                        </label>
                                    </div>
                                    <label>
                                        <span className="mono">{t('Votre commentaire', 'Your comment')}</span>
                                        <textarea rows="4" required maxLength={1000} value={data.content} onChange={(e) => setData('content', e.target.value)} />
                                        {errors.content && <em>{errors.content}</em>}
                                    </label>
                                    <button type="submit" className="pf-cta" disabled={processing}>{processing ? '…' : t('Publier', 'Publish')}<span aria-hidden="true">→</span></button>
                                </form>
                            </div>
                        </article>
                    </div>

                    {recentBlogs.length > 0 && (
                        <div className="pf-art-suite">
                            <div className="pf-art-suite-tete" data-apparait>
                                <p className="mono">{t('À lire ensuite', 'Read next')}</p>
                                <Link className="pf-lien" href="/blog">{t('Tous les articles', 'All posts')} →</Link>
                            </div>
                            <ul>
                                {recentBlogs.map((b, i) => (
                                    <li key={b.id} data-apparait style={{ '--r': i }}>
                                        <Link href={`/blog/${b.slug}`}>
                                            <figure><Couverture article={b} /></figure>
                                            <span className="mono">{dateCourte(b.published_at, en)}{b.minutes ? ` · ${b.minutes} min` : ''}</span>
                                            <strong>{b.title}</strong>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            </div>
        </BlueprintLayout>
    );
}
