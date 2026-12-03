import React, { useEffect, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { apparition } from '@/effets/apparition';
import '../../css/accueil-dev.css';
import '../../css/projets-pages.css';
import '../../css/contact-page.css';

/* Contact : à gauche le titre et les contacts directs, à droite un formulaire court
   (type de projet en un clic, nom, e-mail, message). */

const WA = '237676383986';
const EMAIL = 'franckdimitri009@gmail.com';

const PROJETS = [
    ['Site vitrine', 'Showcase website'],
    ['Boutique en ligne', 'Online shop'],
    ['Application de gestion', 'Business app'],
    ['Autre', 'Other'],
];

const CANAUX = [
    ['WhatsApp', '+237 676 383 986', `https://wa.me/${WA}?text=Bonjour%20Franck`],
    ['E-mail', EMAIL, `mailto:${EMAIL}`],
    ['LinkedIn', 'Franck Dimitri', 'https://linkedin.com/in/franck-dimitri-kouongme'],
];

export default function Contact() {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);
    const [projet, setProjet] = useState(null);

    const { data, setData, post, processing, errors, reset, recentlySuccessful, transform } = useForm({
        name: '', email: '', message: '', platform_origin: 'web',
    });

    useEffect(() => apparition(racine.current), []);

    // ?prefill=… (depuis la discussion de l'accueil) : le texte arrive dans le message
    useEffect(() => {
        const prefill = new URLSearchParams(window.location.search).get('prefill');
        if (prefill) setData('message', prefill);
    }, []);

    const libelle = projet !== null ? PROJETS[projet][en ? 1 : 0] : null;
    const complet = (texte) => (libelle ? `${t('Projet', 'Project')} : ${libelle}\n\n${texte}` : texte);

    const envoyer = (e) => {
        e.preventDefault();
        transform((d) => ({ ...d, message: complet(d.message) }));
        post('/contact', { preserveScroll: true, onSuccess: () => { reset(); setProjet(null); } });
    };

    return (
        <BlueprintLayout>
            <SEO
                title="Contacter Mr Dim's — Développeur Full Stack au Cameroun"
                description="Un projet web ? Contactez Mr Dim's (Franck Dimitri), ingénieur logiciel Full Stack à Yaoundé, par WhatsApp, email ou formulaire. Réponse sous 24h."
                breadcrumbs={[{ name: 'Contact', path: '/contact' }]}
            />
            <div className="pf pf-pp pf-ct" ref={racine}>
                <section className="pf-cadre" data-zone="Contact">
                    <div className="pf-ct-grille">
                        <div className="pf-pp-tete">
                            <p className="mono" data-apparait>{t('Disponible · réponse sous 24 h', 'Available · reply within 24 h')}</p>
                            <h1 data-apparait style={{ '--r': 1 }}>{t('Parlons ', 'Let’s talk ')}<span className="pf-script">{t('projet', 'project')}</span>.</h1>
                            <p className="chapo" data-apparait style={{ '--r': 2 }}>
                                {t('Décrivez votre idée en quelques lignes. Je vous réponds avec les prochaines étapes.', 'Describe your idea in a few lines. I’ll reply with the next steps.')}
                            </p>
                            <ul className="pf-ct-canaux" data-apparait style={{ '--r': 3 }}>
                                {CANAUX.map(([nom, poignee, url]) => (
                                    <li key={nom}>
                                        <a href={url} target={url.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer">
                                            <span className="mono">{nom}</span>
                                            <strong className="notranslate" translate="no">{poignee}</strong>
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <form className="pf-ct-form" onSubmit={envoyer} data-apparait style={{ '--r': 2 }}>
                            <div className="pf-filtres pf-ct-puces" role="group" aria-label={t('Type de projet', 'Project type')}>
                                {PROJETS.map(([fr, enTxt], i) => (
                                    <button key={fr} type="button" className="mono" aria-pressed={projet === i} onClick={() => setProjet(projet === i ? null : i)}>{en ? enTxt : fr}</button>
                                ))}
                            </div>
                            <div className="pf-ct-deux">
                                <label className="pf-ct-champ">
                                    <span className="mono">{t('Nom', 'Name')}</span>
                                    <input type="text" required value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" />
                                    {errors.name && <em>{errors.name}</em>}
                                </label>
                                <label className="pf-ct-champ">
                                    <span className="mono">E-mail</span>
                                    <input type="email" required value={data.email} onChange={(e) => setData('email', e.target.value)} autoComplete="email" />
                                    {errors.email && <em>{errors.email}</em>}
                                </label>
                            </div>
                            <label className="pf-ct-champ">
                                <span className="mono">{t('Votre projet', 'Your project')}</span>
                                <textarea rows="5" required value={data.message} onChange={(e) => setData('message', e.target.value)} />
                                {errors.message && <em>{errors.message}</em>}
                            </label>
                            <div className="pf-ct-actions">
                                <button type="submit" className="pf-cta" disabled={processing}>{processing ? t('Envoi…', 'Sending…') : t('Envoyer', 'Send')}<span aria-hidden="true">→</span></button>
                                <a className="pf-lien" href={`https://wa.me/${WA}?text=${encodeURIComponent(complet(data.message) || t('Bonjour Franck', 'Hello Franck'))}`} target="_blank" rel="noopener noreferrer">{t('ou sur WhatsApp', 'or on WhatsApp')} ↗</a>
                            </div>
                            {recentlySuccessful && <p className="mono pf-ct-ok" role="status">{t('Message envoyé ✓ Je vous réponds sous 24 h.', 'Message sent ✓ I’ll reply within 24 h.')}</p>}
                        </form>
                    </div>
                </section>
            </div>
        </BlueprintLayout>
    );
}
