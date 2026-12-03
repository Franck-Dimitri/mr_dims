import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import Markdown from '@/Components/Home/Markdown';
import { empreinte } from '@/effets/journal';
import { apparition } from '@/effets/apparition';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';

/* Fiche projet : étude de cas. En-tête « commit », informations clés, grande capture qui se dévoile,
   colonne collante (stack, fonctionnalités) à côté du texte, galerie, projet suivant. */

const liste = (v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') { try { const x = JSON.parse(v); return Array.isArray(x) ? x : []; } catch { return v.split(',').map((s) => s.trim()).filter(Boolean); } }
    return [];
};
const couper = (titre = '') => { const [nom, ...reste] = titre.split(/\s[—–-]\s/); return [nom.trim(), reste.join(' — ').trim()]; };
const hote = (url) => { try { return new URL(url).host; } catch { return null; } };
const STATUTS = { completed: ['Livré', 'Delivered'], in_progress: ['En cours', 'In progress'], planned: ['Prévu', 'Planned'] };

export default function Show({ project, otherProjects = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const t = (fr, en) => (lang === 'en' ? en : fr);
    const racine = useRef(null);
    const [boite, setBoite] = useState(null);

    const [nom, sous] = couper(project.title);
    const stack = liste(project.tech_stack);
    const images = liste(project.images);
    const atouts = liste(project.key_features);
    const capture = project.cover_image || images[0] || null;
    const galerie = images.filter((x) => x !== capture);
    const dateRef = project.end_date || project.start_date || project.created_at;
    const annee = dateRef ? new Date(dateRef).getFullYear() : null;
    const statut = STATUTS[project.status] ? STATUTS[project.status][lang === 'en' ? 1 : 0] : null;
    const suivant = otherProjects[0] || null;
    const [nomSuivant, sousSuivant] = suivant ? couper(suivant.title) : ['', ''];

    useEffect(() => apparition(racine.current), [project.slug]);
    useEffect(() => {
        const echap = (e) => e.key === 'Escape' && setBoite(null);
        window.addEventListener('keydown', echap);
        return () => window.removeEventListener('keydown', echap);
    }, []);

    const meta = [
        annee && [t('Année', 'Year'), annee],
        project.development_time && [t('Durée', 'Duration'), project.development_time],
        statut && [t('Statut', 'Status'), statut, true],
        stack.length > 0 && ['Stack', stack.slice(0, 2).join(' · ')],
    ].filter(Boolean);

    return (
        <BlueprintLayout>
            <SEO
                type="project"
                title={project.title}
                description={project.excerpt || `${project.title}, un projet de Mr Dim's (Franck Dimitri).`}
                image={capture}
                project={{ name: project.title, keywords: stack, liveUrl: project.live_url, codeRepository: project.repository_url, dateCreated: project.created_at }}
                breadcrumbs={[{ name: 'Projets', path: '/projects' }, { name: project.title, path: `/projects/${project.slug}` }]}
            />
            <div className="pf pf-pp" ref={racine}>
                <section className="pf-cadre" data-zone={nom}>
                    <div className="pf-pp-tete">
                        <Link href="/projects" className="pf-pp-retour mono" data-apparait>← git log</Link>
                        <p className="mono" data-apparait style={{ '--r': 1 }}>commit {empreinte(project.slug)}{annee ? ` · ${annee}` : ''} · {t('fusionné dans main', 'merged into main')}</p>
                        <h1 className="notranslate" translate="no" data-apparait style={{ '--r': 2 }}>{nom}<span style={{ color: 'var(--accent)' }}>.</span></h1>
                        {sous && <p className="chapo" data-apparait style={{ '--r': 3 }}><strong style={{ color: 'var(--encre)' }}>{sous}</strong></p>}
                        {project.excerpt && <p className="chapo" data-apparait style={{ '--r': 4, marginTop: 14 }}>{project.excerpt}</p>}
                    </div>

                    {meta.length > 0 && (
                        <dl className="pf-cas-meta" data-apparait style={{ gridTemplateColumns: `repeat(${meta.length}, 1fr)` }}>
                            {meta.map(([k, v, accent]) => <div key={k}><dt className="mono">{k}</dt><dd className={accent ? 'accent' : ''}>{v}</dd></div>)}
                        </dl>
                    )}
                    <div className="pf-cas-actions" data-apparait style={{ '--r': 1 }}>
                        {project.live_url && <a className="pf-cta" href={project.live_url} target="_blank" rel="noreferrer">{t('Voir le site', 'Visit site')}<span aria-hidden="true">↗</span></a>}
                        {project.repository_url && <a className="pf-lien" href={project.repository_url} target="_blank" rel="noreferrer">{t('Code source', 'Source code')} ↗</a>}
                        <a className="pf-lien" href="/#contact">{t('Un projet similaire ?', 'A similar project?')}</a>
                    </div>

                    <figure className="pf-cas-capture" data-anime>
                        <div className="vue">
                            {capture ? <img src={capture} alt={t(`${nom}, aperçu`, `${nom}, preview`)} /> : <span className="vitre-vide" aria-hidden="true">{nom.slice(0, 2)}</span>}
                        </div>
                        {project.live_url && <figcaption className="mono" style={{ padding: '10px 4px 0', fontSize: 11 }}>{hote(project.live_url)}</figcaption>}
                    </figure>

                    <div className="pf-cas-corps">
                        <aside className="pf-cas-cote">
                            {stack.length > 0 && (
                                <div data-apparait>
                                    <p className="mono">Stack</p>
                                    <ul className="pf-puces mono">{stack.map((x) => <li key={x}>{x}</li>)}</ul>
                                </div>
                            )}
                            {atouts.length > 0 && (
                                <div data-apparait style={{ '--r': 1 }}>
                                    <p className="mono">{t('Fonctionnalités clés', 'Key features')}</p>
                                    <ul className="pf-atouts-liste">{atouts.map((x) => <li key={x}>{x}</li>)}</ul>
                                </div>
                            )}
                        </aside>
                        <div className="pf-cas-texte" data-apparait style={{ '--r': 1 }}>
                            {project.description_markdown
                                ? <Markdown>{project.description_markdown}</Markdown>
                                : <p>{project.excerpt}</p>}
                        </div>
                    </div>

                    {galerie.length > 0 && (
                        <div className="pf-cas-galerie">
                            {galerie.map((src, i) => (
                                <button key={src} type="button" onClick={() => setBoite(src)} data-apparait style={{ '--r': i % 2 }} aria-label={t('Agrandir la capture', 'Enlarge screenshot')}>
                                    <img src={src} alt="" loading="lazy" />
                                </button>
                            ))}
                        </div>
                    )}

                    {suivant && (
                        <Link href={`/projects/${suivant.slug}`} className="pf-suivant" data-apparait>
                            <span>
                                <span className="mono">{t('Projet suivant', 'Next project')} · commit {empreinte(suivant.slug)}</span>
                                <strong className="notranslate" translate="no">{nomSuivant} →</strong>
                                {sousSuivant && <span style={{ display: 'block', marginTop: 14 }}>{sousSuivant}</span>}
                            </span>
                            {(suivant.cover_image || suivant.images?.[0]) && <figure><img src={suivant.cover_image || suivant.images[0]} alt="" loading="lazy" /></figure>}
                        </Link>
                    )}
                </section>

                {boite && (
                    <div className="pf-boite" role="dialog" aria-label={t('Capture agrandie', 'Enlarged screenshot')} onClick={() => setBoite(null)}>
                        <img src={boite} alt="" />
                    </div>
                )}
            </div>
        </BlueprintLayout>
    );
}
