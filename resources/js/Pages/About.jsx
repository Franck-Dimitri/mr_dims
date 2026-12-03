import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { apparition } from '@/effets/apparition';
import { chaqueImage, clamp } from '@/effets/outils';
import { Methode } from '@/Components/Services/Offres';
import '../../css/accueil-dev.css';
import '../../css/projets-pages.css';
import '../../css/services-pages.css';
import '../../css/apropos-page.css';

/* À propos : présentation, chiffres, parcours en journal git (formation et expériences sur deux branches,
   l'année en grand qui défile avec le scroll), stack en arborescence, méthode, appel final.
   Le parcours vient du CV de Franck (non publié sur le site). */

const PARCOURS = [
    { annee: 2023, voie: 'f', fr: ['Baccalauréat', 'Le point de départ.'], en: ['High school diploma', 'Where it all starts.'] },
    { annee: 2024, voie: 'f', fr: ['Génie logiciel, niveau 1', 'Première année de formation d’ingénieur informaticien.'], en: ['Software engineering, year 1', 'First year of computer engineering.'] },
    {
        annee: 2024, date: ['Juin 2024', 'June 2024'], voie: 'p', org: 'Zynode Technologies',
        fr: ['Développeur full stack', 'Site vitrine moderne pour une structure technologique : pages de services et de contact, travail sur l’UX/UI et les performances.'],
        en: ['Full stack developer', 'Modern showcase site for a tech company: services and contact pages, UX/UI and performance work.'],
        stack: ['Python', 'Django', 'API REST', 'Tailwind CSS'],
    },
    { annee: 2025, voie: 'f', fr: ['Génie logiciel, niveau 2', 'Deuxième année du cycle.'], en: ['Software engineering, year 2', 'Second year of the program.'] },
    {
        annee: 2025, date: ['Juillet 2025', 'July 2025'], voie: 'p', org: 'Sellify',
        fr: ['Développeur full stack', 'Plateforme e-commerce où les vendeurs gèrent produits et ventes ; API Laravel (utilisateurs, produits, commandes), architecture modulaire et sécurisée.'],
        en: ['Full stack developer', 'E-commerce platform where sellers manage products and sales; Laravel API (users, products, orders), modular and secure architecture.'],
        stack: ['Laravel', 'React', 'API REST', 'Tailwind CSS'],
    },
    {
        annee: 2025, date: ['2025', '2025'], voie: 'p', org: 'PereNKap',
        fr: ['UI/UX designer & développeur web', 'Application fintech : identité visuelle (logo, charte, interfaces) et dashboard administrateur.'],
        en: ['UI/UX designer & web developer', 'Fintech app: visual identity (logo, guidelines, UI) and admin dashboard.'],
        stack: ['React', 'API REST', 'Tailwind CSS', 'Figma'],
    },
    {
        annee: 2026, date: ['Mars 2026', 'March 2026'], voie: 'p', org: 'Dims Creative Academy',
        fr: ['Développeur full stack', 'Application de gestion de prestations en design graphique : suivi client, portfolio, services, blog, prestataires.'],
        en: ['Full stack developer', 'Management app for graphic design services: client follow-up, portfolio, services, blog, providers.'],
        stack: ['Laravel', 'Inertia.js', 'React', 'Tailwind CSS'],
    },
    { annee: 2026, voie: 'f', fr: ['Génie logiciel, niveau 3', 'Dernière année du cycle.'], en: ['Software engineering, year 3', 'Final year of the program.'] },
    {
        annee: 2026, date: ['Juillet 2026', 'July 2026'], voie: 'p', org: 'Biolinko',
        fr: ['Développeur full stack', 'Plateforme SaaS de micro-boutiques : paiement Mobile Money express, automatisation WhatsApp en un clic, abonnements récurrents et factures PDF automatiques.'],
        en: ['Full stack developer', 'SaaS platform for micro-shops: express Mobile Money checkout, one-click WhatsApp automation, recurring subscriptions and automatic PDF invoices.'],
        stack: ['Laravel', 'Inertia.js', 'React', 'Docker', 'Nginx'],
    },
];

const STACK = [
    ['front-end', ['HTML & CSS', 'React', 'Inertia.js', 'Tailwind CSS']],
    ['back-end', ['PHP', 'Laravel', 'API RESTful', 'Python & Django']],
    ['devops', ['Git & GitHub', 'CI/CD', 'Docker', 'Nginx', 'Déploiement']],
    ['systèmes', ['Linux', 'Windows']],
];

export default function About() {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);
    const journal = useRef(null);
    const [annee, setAnnee] = useState(PARCOURS[0].annee);

    useEffect(() => apparition(racine.current), []);

    // parcours : les branches se tracent avec le scroll, chaque commit s'allume en passant la ligne de lecture,
    // et l'année affichée en grand suit le dernier commit passé
    useEffect(() => {
        const ol = journal.current;
        if (!ol) return undefined;
        const items = [...ol.querySelectorAll('li[data-annee]')];
        let derniere = null;
        return chaqueImage(() => {
            const r = ol.getBoundingClientRect(), lecture = innerHeight * 0.62;
            if (r.bottom < -200 || r.top > innerHeight + 200) return;
            ol.style.setProperty('--p', clamp((lecture - r.top) / r.height).toFixed(4));
            let a = items[0].dataset.annee;
            items.forEach((li) => {
                const passe = li.getBoundingClientRect().top + 14 < lecture;
                li.classList.toggle('passe', passe);
                if (passe) a = li.dataset.annee;
            });
            if (a !== derniere) { derniere = a; setAnnee(Number(a)); }
        });
    }, []);

    const faits = [
        [t('Expérience', 'Experience'), <>3+ <small>{t('ans', 'years')}</small></>],
        [t('Rôle', 'Role'), 'Full stack'],
        ['Base', <>Yaoundé <small>{t('· à distance', '· remote')}</small></>],
        [t('Statut', 'Status'), t('Disponible', 'Available'), true],
    ];

    return (
        <BlueprintLayout>
            <SEO
                type="profile"
                title="À propos de Mr Dim's (Franck Dimitri Kouongme Mbouom)"
                description="Qui est Mr Dim's ? Kouongme Mbouom Franck Dimitri, ingénieur logiciel Full Stack à Yaoundé (Cameroun) depuis plus de 3 ans : Laravel, React, TypeScript, Docker et Linux."
                image="/profile-2026.jpg"
                breadcrumbs={[{ name: 'À propos', path: '/about' }]}
            />
            <div className="pf pf-pp pf-svc pf-ap" ref={racine}>
                <section className="pf-cadre" data-zone={t('À propos', 'About')}>
                    {/* ---------- présentation ---------- */}
                    <div className="pf-ap-hero">
                        <div className="pf-pp-tete">
                            <p className="mono" data-apparait>$ cat README.md</p>
                            <h1 data-apparait style={{ '--r': 1 }}>
                                <span className="notranslate" translate="no">Franck Dimitri,</span><br />
                                {t('alias ', 'aka ')}<span className="pf-script notranslate" translate="no">Mr Dim’s</span>.
                            </h1>
                            {/* nom complet en texte visible : c'est ce que lisent Google et les IA */}
                            <p className="mono pf-ap-nom notranslate" translate="no" data-apparait style={{ '--r': 2 }}>Kouongme Mbouom Franck Dimitri · {t('ingénieur logiciel full stack', 'full stack software engineer')}</p>
                            <p className="chapo" data-apparait style={{ '--r': 3 }}>
                                {t('Je conçois et développe des produits web fiables, de la base de données au dernier pixel. Je comprends votre métier, je cadre le projet, j’écris un code propre et testé, puis je mets en ligne et je reste là pour la suite.',
                                    'I design and build reliable web products, from the database to the last pixel. I learn your business, scope the project, write clean tested code, then ship it and stay around for what comes next.')}
                            </p>
                            <div className="pf-cas-actions" data-apparait style={{ '--r': 4, margin: '34px 0 0' }}>
                                <Link className="pf-cta" href="/contact">{t('Me contacter', 'Get in touch')}<span aria-hidden="true">→</span></Link>
                                <Link className="pf-lien" href="/projects">{t('Voir mes projets', 'See my work')}</Link>
                            </div>
                        </div>
                        <figure className="pf-ap-portrait" data-anime>
                            <div className="vue"><img src="/profile-2026.jpg" alt="Franck Dimitri, alias Mr Dim’s" width="800" height="840" /></div>
                            <figcaption className="mono"><span>profile-2026.jpg</span><span>Yaoundé, {t('Cameroun', 'Cameroon')}</span></figcaption>
                        </figure>
                    </div>

                    <dl className="pf-cas-meta pf-ap-faits" data-apparait style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                        {faits.map(([k, v, accent]) => <div key={k}><dt className="mono">{k}</dt><dd className={accent ? 'accent' : ''}>{v}</dd></div>)}
                    </dl>

                    {/* ---------- parcours ---------- */}
                    <div className="pf-ap-parcours">
                        <div className="pf-svc-tete" data-apparait>
                            <p className="mono">$ git log --reverse</p>
                            <h2>{t('Mon parcours, ', 'My path, ')}<span className="pf-script">{t('commit par commit', 'commit by commit')}</span>.</h2>
                        </div>
                        <div className="pf-ap-journal">
                            <div className="pf-ap-annee" aria-hidden="true">
                                <span key={annee}>{annee}</span>
                                <p className="mono"><i className="f" />{t('formation', 'education')}<br /><i className="p" />{t('expérience', 'experience')}</p>
                            </div>
                            <div ref={journal} className="pf-ap-graphe">
                            <span className="voie f" aria-hidden="true" /><span className="voie p" aria-hidden="true" />
                            <ol className="pf-ap-log">
                                {PARCOURS.map((c, i) => {
                                    const [titre, texte] = c[en ? 'en' : 'fr'];
                                    return (
                                        <li key={i} data-annee={c.annee} className={c.voie === 'p' ? 'pro' : 'form'}>
                                            <i className="noeud" aria-hidden="true" />
                                            <p className="mono">{c.date ? c.date[en ? 1 : 0] : c.annee} · {c.voie === 'p' ? t('expérience', 'experience') : t('formation', 'education')}</p>
                                            <h3>{titre}{c.org && <> <span className="org notranslate" translate="no">— {c.org}</span></>}</h3>
                                            <p className="texte">{texte}</p>
                                            {c.stack && <ul className="pf-puces mono notranslate" translate="no">{c.stack.map((x) => <li key={x}>{x}</li>)}</ul>}
                                        </li>
                                    );
                                })}
                                <li data-annee={2026} className="tete">
                                    <i className="noeud" aria-hidden="true" />
                                    <p className="mono">HEAD → main · {t('aujourd’hui', 'today')}</p>
                                    <h3>{t('Disponible pour votre projet.', 'Available for your project.')}</h3>
                                    <p className="texte">{t('Freelance, collaborations et missions produit, depuis Yaoundé ou à distance.', 'Freelance, collaborations and product work, from Yaoundé or remotely.')}</p>
                                </li>
                            </ol>
                            </div>
                        </div>
                    </div>

                    {/* ---------- stack ---------- */}
                    <div className="pf-ap-stack">
                        <div className="pf-svc-tete" data-apparait>
                            <p className="mono">$ tree ~/stack</p>
                            <h2>{t('Les outils du ', 'The tools of the ')}<span className="pf-script">{t('quotidien', 'trade')}</span>.</h2>
                            <p className="chapo" style={{ marginTop: 22 }}>
                                {t('Laravel et React au cœur, Docker et Linux pour mettre en ligne, et Figma quand il faut d’abord dessiner. Français courant, anglais en progression.',
                                    'Laravel and React at the core, Docker and Linux to ship, and Figma when it needs designing first. Fluent French, improving English.')}
                            </p>
                        </div>
                        <pre className="pf-ap-arbre notranslate" translate="no" data-anime aria-label={t('Stack technique', 'Tech stack')}>
                            {(() => {
                                let n = 0;
                                const ligne = (contenu, cle) => <span key={cle} className="l" style={{ '--n': n++ }}>{contenu}{'\n'}</span>;
                                const lignes = [ligne(<b>~/stack</b>, 'racine')];
                                STACK.forEach(([dossier, items], d) => {
                                    const dernierDossier = d === STACK.length - 1;
                                    lignes.push(ligne(<>{dernierDossier ? '└── ' : '├── '}<b>{dossier}/</b></>, dossier));
                                    items.forEach((x, j) => {
                                        lignes.push(ligne(<>{dernierDossier ? '    ' : '│   '}{j === items.length - 1 ? '└── ' : '├── '}<em>{x}</em></>, `${dossier}-${x}`));
                                    });
                                });
                                lignes.push(ligne(<span className="bilan">{STACK.length} {t('dossiers', 'directories')}, {STACK.reduce((s, [, x]) => s + x.length, 0)} {t('outils', 'tools')}</span>, 'bilan'));
                                return lignes;
                            })()}
                        </pre>
                    </div>

                    <Methode t={t} en={en} titre={<>{t('Ma façon de ', 'How I ')}<span className="pf-script">{t('travailler', 'work')}</span>.</>} />

                    <div className="pf-svc-fin" data-apparait>
                        <div>
                            <p className="mono">{t('La suite', 'What’s next')}</p>
                            <h2>{t('Le prochain commit, ', 'The next commit, ')}<span className="pf-script">{t('c’est vous', 'is yours')}</span>.</h2>
                            <p>{t('Un site, une boutique, une application métier : parlons-en 20 minutes, c’est offert.', 'A site, a shop, a business app: let’s talk for 20 minutes, free of charge.')}</p>
                        </div>
                        <div className="pf-svc-fin-actions">
                            <Link className="pf-cta" href="/contact">{t('Parlons projet', 'Let’s talk')}<span aria-hidden="true">→</span></Link>
                            <Link className="pf-lien" href="/services">{t('Voir les offres', 'See the offers')}</Link>
                        </div>
                    </div>
                </section>
            </div>
        </BlueprintLayout>
    );
}
