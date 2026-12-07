import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Deferred, Link, useForm, usePage } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import FondBranches from '@/Components/Fond/FondBranches';
import Ordinateur3D from '@/Components/Fond/Ordinateur3D';
import { useLanguage } from '@/Context/LanguageContext';
import { arrivee, fenetre, calendrier, encadrer } from '@/effets/portfolio';
import Discussion from '@/Components/Accueil/Discussion';
import Ouverture from '@/Components/Accueil/Ouverture';
import { galerie } from '@/effets/journal';
import { apropos } from '@/effets/apropos';
import { badgeApropos } from '@/effets/badge';
import '../../css/accueil-dev.css';

/* Nouvel accueil (skill site-portfolio-dev) : hero sur fond « branches git », projets en fenêtres, activité GitHub réelle,
   « Demander », contact encadré, pied de page révélé. Page d’accueil (« / »). */

const WHATSAPP = 'https://wa.me/237676383986?text=Bonjour%20Franck';
const EMAIL = 'franckdimitri009@gmail.com';
const GITHUB = 'https://github.com/Franck-Dimitri';
const LINKEDIN = 'https://linkedin.com/in/franck-dimitri-kouongme';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const t = (lang, fr, en) => (lang === 'en' ? en : fr);
const deuxChiffres = (i) => String(i + 1).padStart(2, '0');

/** « Motriks — Pilotage des équipes… » → ['Motriks', 'Pilotage des équipes…'] */
const couper = (titre = '') => {
    const [nom, ...reste] = titre.split(/\s[—–-]\s/);
    return [nom.trim(), reste.join(' — ').trim()];
};
const stackDe = (tech) => {
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') { try { return JSON.parse(tech); } catch { return tech.split(',').map((s) => s.trim()); } }
    return [];
};
/** Découpe un texte en mots <span class="mot"> (pour les animations mot à mot), à partir du rang `depart` */
const Mots = ({ texte, depart = 0 }) => texte.split(' ').map((m, i) => (
    <React.Fragment key={i}>{i > 0 && ' '}<span className="mot" style={{ '--m': depart + i }}>{m}</span></React.Fragment>
));
const hote = (url) => { try { return new URL(url).host; } catch { return null; } };

function Hero({ lang }) {
    const section = useRef(null);
    const titre = useRef(null);
    const [ancres, setAncres] = useState(null);

    // Le fond se cale sur le titre : la branche « idée » passe au-dessus, main en dessous, la fusion après la fin
    useEffect(() => {
        const mesurer = () => {
            if (!section.current || !titre.current) return;
            const s = section.current.getBoundingClientRect();
            const h = titre.current.getBoundingClientRect();
            const fins = [...titre.current.querySelectorAll('.ligne > span')].map((e) => e.getBoundingClientRect().right);
            setAncres({ haut: h.top - s.top - 34, bas: h.bottom - s.top + 30, droite: Math.max(...fins) - s.left + 28 });
        };
        mesurer();
        document.fonts?.ready.then(mesurer);
        const ro = new ResizeObserver(mesurer);
        ro.observe(section.current);
        return () => ro.disconnect();
    }, [lang]);

    return (
        <section ref={section} className="pf-hero pf-colle" data-arrivee data-zone={t(lang, 'Accueil', 'Home')}>
            <FondBranches
                ancres={ancres}
                etiquettes={{
                    idee: t(lang, 'idée', 'idea'),
                    retours: t(lang, 'retours', 'feedback'),
                    main: 'main',
                    version: t(lang, 'v1.0 · en ligne', 'v1.0 · live'),
                }}
            />
            <Ordinateur3D lang={lang} destination=".pf-tete-zone" />
            <div className="pf-hero-in">
                <div className="pf-hero-haut mono" data-in="monte" data-at="0">
                    <span><span translate="no" className="notranslate">Mr Dim's</span> — {t(lang, 'ingénieur logiciel full stack', 'full stack software engineer')}</span>
                    <span>Laravel · React · Mobile Money</span>
                </div>

                <h1 ref={titre}>
                    <span className="ligne"><span data-in="surgit" data-at="250">{t(lang, 'De l’idée', 'From idea')}</span></span>
                    <span className="ligne"><span data-in="surgit" data-at="360">{t(lang, 'à la ', 'to ')}<span className="pf-script"><span className="pf-script-mot">production</span></span><b>.</b></span></span>
                </h1>

                <div className="pf-hero-bas">
                    <p data-in="monte" data-at="700">
                        {t(lang,
                            'Je crée des solutions sur mesure, modernes et robustes : sites web, applications web et API REST, de l’idée jusqu’à la mise en ligne.',
                            'I build custom, modern and robust solutions: websites, web applications and REST APIs, from the first idea to launch.')}
                    </p>
                    <div className="pf-hero-actions" data-in="monte" data-at="820">
                        <a className="pf-cta" href="#contact">{t(lang, 'Démarrer un projet', 'Start a project')}<span aria-hidden="true">→</span></a>
                        <a className="pf-lien" href="#projets">{t(lang, 'Voir les projets', 'See the work')}</a>
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Un projet de la galerie en zigzag : capture dans un cadre sobre ; au survol, nom, description, stack et bouton */
// zigzag : un projet à gauche, le suivant à droite, chacun remonte sur le bas du précédent
const PLACES = [{ col: '2 / 7', cote: -1 }, { col: '6 / 11', cote: 1 }];

function Projet({ p, i, lang }) {
    const image = p.cover_image || p.capture_longue;
    const annee = (p.end_date || p.start_date || p.created_at) ? new Date(p.end_date || p.start_date || p.created_at).getFullYear() : null;
    const page = `/projects/${p.slug}`;
    const place = PLACES[i % 2];
    return (
        <article className={`pf-flottant${i ? ' superpose' : ''}`} data-cote={place.cote} style={{ gridColumn: place.col, gridRow: i + 1, zIndex: i + 1 }}>
            <div className="pf-cadre-projet">
                <p className="pf-cadre-haut mono" aria-hidden="true"><span>{p.num} — {hote(p.live_url) || p.slug.split('-')[0]}</span><span>{annee}</span></p>
                <Link href={page} className="pf-cadre-image" tabIndex={-1} aria-hidden="true">
                    {image ? <img src={image} alt="" loading="lazy" /> : <span className="vitre-vide">{p.nom.slice(0, 2)}</span>}
                </Link>
            </div>
            {/* infos dans une bulle à côté de la capture (côté libre), au survol ou au clavier ; sous l'image sur écran tactile */}
            <div className="pf-bulle-projet">
                <div className="pf-bulle-in">
                    <h3 translate="no" className="notranslate">{p.nom}</h3>
                    {(p.sous || p.excerpt) && <p>{p.sous || p.excerpt}</p>}
                    <ul className="pf-puces mono">{p.stack.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ul>
                    <Link className="pf-cta petit" href={page}>{t(lang, 'Voir le projet', 'View project')}<span aria-hidden="true">→</span></Link>
                </div>
            </div>
        </article>
    );
}

function Activite({ activite, lang }) {
    const ref = useRef(null);
    useEffect(() => {
        if (!activite) return undefined;
        const el = ref.current;
        const arret = calendrier(el, activite.jours);
        // les cases s'allument de gauche à droite (semaine par semaine), à chaque arrivée sur le bloc
        el.querySelectorAll('i').forEach((c, k) => c.style.setProperty('--d', `${Math.floor(k / 7) * 22 + (k % 7) * 4}ms`));
        el.classList.remove('vu');
        const io = new IntersectionObserver(([e]) => el.classList.toggle('vu', e.isIntersecting), { threshold: 0.35 });
        io.observe(el);
        return () => { io.disconnect(); arret(); };
    }, [activite]);
    if (!activite) return null;
    return (
        <div className="pf-activite">
            <p className="mono">
                {t(lang, 'Activité GitHub', 'GitHub activity')} · {activite.total.toLocaleString(lang === 'en' ? 'en' : 'fr')} {t(lang, 'contributions en 12 mois', 'contributions in 12 months')}
            </p>
            <div className="cal" ref={ref} />
            <p className="mono legende-cal">{t(lang, 'Moins', 'Less')} <i data-n="0" /><i data-n="1" /><i data-n="2" /><i data-n="3" /><i data-n="4" /> {t(lang, 'Plus', 'More')}</p>
        </div>
    );
}

function Contact({ lang }) {
    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({ name: '', email: '', message: '', platform_origin: 'web' });
    const envoyer = (e) => { e.preventDefault(); post('/contact', { preserveScroll: true, onSuccess: () => reset() }); };
    return (
        <section id="contact" className="pf-contact" data-zone="Contact">
            <h2 className="encadre"><span className="cr g" aria-hidden="true">&gt;</span> {t(lang, 'Parlons projet', 'Let’s build')} <span className="cr d" aria-hidden="true">&lt;</span></h2>
            <div className="pf-contact-grille">
                <div>
                    <p className="mono">{t(lang, 'Réponse sous 24 h', 'Reply within 24 h')}</p>
                    <div className="pf-contact-liens">
                        <a href={WHATSAPP} target="_blank" rel="noreferrer"><span>WhatsApp</span><span>↗</span></a>
                        <a href={`mailto:${EMAIL}`}><span>{EMAIL}</span><span>↗</span></a>
                        <a href={GITHUB} target="_blank" rel="noreferrer"><span>GitHub</span><span>↗</span></a>
                        <a href={LINKEDIN} target="_blank" rel="noreferrer"><span>LinkedIn</span><span>↗</span></a>
                    </div>
                </div>
                <form className="pf-form" onSubmit={envoyer}>
                    <div><label htmlFor="pf-nom">{t(lang, 'Nom', 'Name')}</label><input id="pf-nom" required value={data.name} onChange={(e) => setData('name', e.target.value)} />{errors.name && <p className="erreur">{errors.name}</p>}</div>
                    <div><label htmlFor="pf-email">E-mail</label><input id="pf-email" type="email" required value={data.email} onChange={(e) => setData('email', e.target.value)} />{errors.email && <p className="erreur">{errors.email}</p>}</div>
                    <div><label htmlFor="pf-message">{t(lang, 'Votre projet', 'Your project')}</label><textarea id="pf-message" rows="3" required value={data.message} onChange={(e) => setData('message', e.target.value)} />{errors.message && <p className="erreur">{errors.message}</p>}</div>
                    <button type="submit" className="pf-btn" disabled={processing}>{processing ? '…' : t(lang, 'Envoyer', 'Send')} <i aria-hidden="true">↗</i></button>
                    {recentlySuccessful && <p className="pf-envoye" role="status">{t(lang, 'Message envoyé. Je vous réponds sous 24 h.', 'Message sent. I’ll reply within 24 h.')}</p>}
                </form>
            </div>
        </section>
    );
}

export default function Accueil({ projects = [], blogs = [], services = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const racine = useRef(null);

    const projets = projects.map((p, i) => {
        const [nom, sous] = couper(p.title);
        return { ...p, nom, sous, num: deuxChiffres(i), stack: stackDe(p.tech_stack) };
    });
    const avecImage = projets.filter((p) => p.cover_image);

    // Ouverture (logo, ordinateur, « Découvrir qui je suis ») puis arrivée du hero
    const [ouvertureFinie, setOuvertureFinie] = useState(false);
    useIsoLayoutEffect(() => (ouvertureFinie ? arrivee(racine.current.querySelector('[data-arrivee]')) : undefined), [ouvertureFinie]);

    useEffect(() => {
        const $ = (s) => racine.current.querySelector(s);
        const arrets = [
            ...[...racine.current.querySelectorAll('.fenetre')].map(fenetre),
            galerie($('.pf-galerie')),
            apropos($('.pf-apropos')),
            badgeApropos($('.pf-apropos')),
            encadrer($('.encadre')),
        ];
        // apparition douce au scroll des éléments marqués data-apparait
        const apparaitre = new IntersectionObserver((entrees) => entrees.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('vu'); apparaitre.unobserve(e.target); }
        }), { rootMargin: '0px 0px -10% 0px' });
        racine.current.querySelectorAll('[data-apparait]').forEach((n) => apparaitre.observe(n));
        arrets.push(() => apparaitre.disconnect());
        return () => arrets.forEach((f) => f());
    }, []);

    // sections collées (sticky) : leur bas reste au bas de l'écran pendant que la section suivante glisse par-dessus
    useEffect(() => {
        const collees = [...racine.current.querySelectorAll('.pf-colle')];
        const regler = () => collees.forEach((c) => { c.style.top = `${Math.min(0, window.innerHeight - c.offsetHeight)}px`; });
        regler();
        const ro = new ResizeObserver(regler);
        collees.forEach((c) => ro.observe(c));
        window.addEventListener('resize', regler);
        return () => { ro.disconnect(); window.removeEventListener('resize', regler); collees.forEach((c) => { c.style.top = ''; }); };
    }, []);

    const dateArticle = (d) => (d ? new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

    return (
        <BlueprintLayout piedRevele>
            <Ouverture lang={lang} onFin={() => setOuvertureFinie(true)} />
            <SEO
                title="Mr Dim's — Franck Dimitri Kouongme Mbouom, Ingénieur Logiciel Full Stack à Yaoundé"
                description="Mr Dim's, c'est Franck Dimitri Kouongme Mbouom, ingénieur logiciel Full Stack à Yaoundé (Cameroun) : applications web Laravel et React, paiements Mobile Money et déploiement."
            />
            <div className="pf" ref={racine}>
                {/* empilement : le hero reste collé pendant que « À propos » glisse par-dessus */}
                <div className="pf-empile">
                <Hero lang={lang} />

                {/* À propos : qui je suis, avant les projets */}
                <section className="pf-cadre pf-apropos pf-par-dessus" data-zone={t(lang, 'À propos', 'About')}>
                    <img className="pf-avatar" src="/profile-2026.jpg" alt="" aria-hidden="true" width="800" height="840" />
                    <div className="pf-apropos-grille">
                        {/* badge suspendu à une corde : on le balance et on le retourne à la souris (effets/badge.js) */}
                        <div className="pf-badge-zone">
                            <div className="pf-pendule">
                                <span className="pf-corde" aria-hidden="true" />
                                <div className="pf-badge" role="img" aria-label={t(lang, 'Badge de Franck Dimitri, alias Mr Dim’s, développeur full stack. Se balance et se retourne à la souris.', 'Badge of Franck Dimitri, aka Mr Dim’s, full stack developer. Swing and flip it with the mouse.')}>
                                    <div className="pf-badge-face avant">
                                        <span className="pf-badge-trou" aria-hidden="true" />
                                        <div className="pf-badge-photo"><img src="/profile-2026.jpg" alt="" width="800" height="840" draggable="false" /></div>
                                        <p className="pf-badge-nom notranslate" translate="no">Franck Dimitri</p>
                                        <p className="mono pf-badge-role">Mr Dim’s · full stack</p>
                                    </div>
                                    <div className="pf-badge-face arriere" aria-hidden="true">
                                        <span className="pf-badge-trou" />
                                        <span className="pf-badge-logo"><b />MR DIM’S</span>
                                        <p className="pf-badge-site notranslate" translate="no">mrdims.dev</p>
                                        <p className="mono pf-badge-role">{t(lang, 'Développeur fullstack', 'Fullstack developer')}</p>
                                    </div>
                                </div>
                            </div>
                            <p className="mono pf-badge-aide" aria-hidden="true">{t(lang, 'balancez-moi · double-clic pour me retourner', 'swing me · double-click to flip')}</p>
                        </div>
                        <div className="pf-apropos-texte">
                            <p className="mono" data-apparait style={{ '--r': 0 }}>$ whoami</p>
                            <h2 data-anime>
                                <span translate="no" className="notranslate"><Mots texte="Franck Dimitri," /></span>{' '}
                                <Mots texte={t(lang, 'alias', 'aka')} depart={2} />{' '}
                                <span className="pf-script pf-ecrit notranslate" translate="no">Mr Dim’s</span>
                                <span className="mot" style={{ '--m': 4 }}>.</span>
                            </h2>
                            <p className="pf-apropos-chapo">
                                <Mots texte={t(lang,
                                    'Développeur full stack, je conçois et développe des produits web fiables, de la base de données au dernier pixel. Je comprends votre métier, je cadre le projet, j’écris un code propre et testé, puis je mets en ligne et je reste là pour la suite.',
                                    'Full stack developer, I design and build reliable web products, from the database to the last pixel. I learn your business, scope the project, write clean tested code, then ship it and stay around for what comes next.')} />
                            </p>
                            <dl className="pf-faits" data-anime>
                                <div><dt className="mono">{t(lang, 'Expérience', 'Experience')}</dt><dd><span data-compte="3">3</span>+ <small>{t(lang, 'ans', 'years')}</small></dd></div>
                                <div><dt className="mono">{t(lang, 'Rôle', 'Role')}</dt><dd>Full stack</dd></div>
                                <div><dt className="mono">{t(lang, 'Statut', 'Status')}</dt><dd className="accent">{t(lang, 'Disponible', 'Available')}</dd></div>
                            </dl>
                            <div className="pf-boutons" data-apparait style={{ '--r': 1 }}>
                                <Link className="pf-cta petit" href="/about">{t(lang, 'Mon parcours', 'My story')}<span aria-hidden="true">→</span></Link>
                                <a className="pf-lien" href="#contact">{t(lang, 'Me contacter', 'Get in touch')}</a>
                            </div>
                        </div>
                    </div>

                    {/* activité GitHub, au centre, encadrée de traits aux quatre coins */}
                    <div className="pf-activite-cadre" data-anime>
                        <i className="coin c1" /><i className="coin c2" /><i className="coin c3" /><i className="coin c4" />
                        <Deferred data="activite" fallback={<div className="pf-cal-squelette" aria-hidden="true" />}>
                            <ActiviteDifferee lang={lang} />
                        </Deferred>
                    </div>
                </section>

                </div>

                <section id="projets" className="pf-projets" data-zone={t(lang, 'Projets', 'Work')}>
                    <div className="pf-cadre pf-tete-zone">
                        <div className="pf-tete-projets">
                            <p className="mono">$ git log --{t(lang, 'projets', 'projects')} --oneline</p>
                            <h2>{t(lang, 'Ce qui tourne en ', 'What runs in ')}<span className="pf-script">production</span>.</h2>
                            <div className="pf-tete-bas">
                                <p>{t(lang, 'Des projets livrés de bout en bout : conception, code, paiements et mise en ligne.', 'Projects delivered end to end: design, code, payments and launch.')}</p>
                                <Link className="pf-lien" href="/projects">{t(lang, 'Tous les projets', 'All projects')} →</Link>
                            </div>
                        </div>
                    </div>
                    {/* galerie en zigzag : chaque projet glisse sur le précédent au scroll, infos au survol */}
                    <div className="pf-cadre">
                        <div className="pf-galerie">
                            {/* branches git : main à gauche, feature à droite ; tracées par le script */}
                            <svg className="pf-branches-galerie" aria-hidden="true" />
                            {projets.slice(0, 4).map((p, i) => <Projet key={p.slug} p={p} i={i} lang={lang} />)}
                        </div>
                    </div>
                </section>

                <div className="pf-empile">
                {blogs.length > 0 && (
                    <section className="pf-cadre pf-ecrits pf-colle" data-zone={t(lang, 'Écrits', 'Writing')}>
                        <div className="pf-tete-projets pf-tete-ecrits">
                            <p className="mono" data-apparait>$ cat ~/{t(lang, 'ecrits', 'writing')}/*.md</p>
                            <h2 data-apparait style={{ '--r': 1 }}>{t(lang, 'Notes de ', 'Notes from the ')}<span className="pf-script">{t(lang, 'terrain', 'field')}</span>.</h2>
                            <div className="pf-tete-bas" data-apparait style={{ '--r': 2 }}>
                                <p>{t(lang, 'Ce que j’apprends en construisant : produits, code, entrepreneuriat.', 'What I learn while building: products, code, entrepreneurship.')}</p>
                                <Link className="pf-lien" href="/blog">{t(lang, 'Tous les articles', 'All articles')} →</Link>
                            </div>
                        </div>
                        {/* articles côte à côte : celui qu'on survole s'élargit et dévoile son résumé */}
                        <div className="pf-articles-rangee">
                            {blogs.map((b, i) => (
                                <Link key={b.slug} href={`/blog/${b.slug}`} className="pf-article" data-apparait style={{ '--r': i }}>
                                    {b.image
                                        ? <img src={b.image} alt="" loading="lazy" />
                                        : <span className="pf-article-vide" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>}
                                    <span className="pf-article-infos">
                                        <span className="mono">{dateArticle(b.published_at)} · {b.minutes} min</span>
                                        <strong>{b.title}</strong>
                                        {b.meta_description && <span className="pf-article-resume">{b.meta_description}</span>}
                                        <span className="pf-article-lire mono">{t(lang, 'Lire l’article', 'Read the article')} →</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* discussion : glisse par-dessus la section Écrits (empilement, page moins longue) */}
                <section className="pf-discussion pf-par-dessus" data-zone={t(lang, 'Demander', 'Ask')}>
                    <div className="pf-cadre">
                        <div className="pf-tete-projets pf-tete-discussion">
                            <p className="mono" data-apparait>$ mrdims ask</p>
                            <h2 data-apparait style={{ '--r': 1 }}>{t(lang, 'Une question ? ', 'A question? ')}<span className="pf-script">{t(lang, 'Demandez', 'Just ask')}</span>.</h2>
                            <div className="pf-tete-bas" data-apparait style={{ '--r': 2 }}>
                                <p>{t(lang, 'Des réponses courtes et concrètes sur mes projets, mon parcours, mes services et comment me joindre.', 'Short, practical answers about my projects, background, services and how to reach me.')}</p>
                            </div>
                        </div>
                        <div data-apparait style={{ '--r': 3 }}>
                            <Discussion lang={lang} projets={projets} blogs={blogs} services={services} />
                        </div>
                    </div>
                </section>
                </div>

                <Contact lang={lang} />
            </div>
        </BlueprintLayout>
    );
}

// Sous <Deferred>, `activite` arrive dans les props de la page une fois chargée
function ActiviteDifferee({ lang }) {
    const { activite } = usePage().props;
    return <Activite activite={activite} lang={lang} />;
}
