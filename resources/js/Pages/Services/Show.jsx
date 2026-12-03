import React, { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import Markdown from '@/Components/Home/Markdown';
import { useLanguage } from '@/Context/LanguageContext';
import { apparition } from '@/effets/apparition';
import { Conditions, estForfait, LigneOffre, Methode, Regle, segment } from '@/Components/Services/Offres';
import { formatPrice, isOnQuote, WHATSAPP } from './shared';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';
import '../../../css/services-pages.css';

/* Fiche d'une offre : en-tête, informations clés, place de l'offre sur la règle des prix,
   colonne collante (tarif, contact, stack, conditions) à côté du détail, méthode, autres offres. */

export default function Show({ service, otherServices = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);

    const stack = Array.isArray(service.tech_stack) ? service.tech_stack : [];
    const forfait = estForfait(service);
    const total = otherServices.length + 1;
    const echelle = forfait
        ? [service, ...otherServices.filter(estForfait)].sort((a, b) => (a.position || 0) - (b.position || 0))
        : [];
    const message = t(`Bonjour Franck, je suis intéressé par votre offre « ${service.title} ».`, `Hello Franck, I'm interested in your service "${service.title}".`);

    useEffect(() => apparition(racine.current), [service.slug]);

    const meta = [
        [t('Tarif', 'Price'), formatPrice(service, en), true],
        service.audience && [t('Pour', 'For'), service.audience],
        [t('Paiement', 'Payment'), '50 · 30 · 20 %'],
        [t('Premier échange', 'First call'), t('20 min, offert', '20 min, free')],
    ].filter(Boolean);

    return (
        <BlueprintLayout>
            <SEO
                title={`${service.title} — Services de Mr Dim's`}
                description={service.excerpt}
                breadcrumbs={[{ name: 'Services', path: '/services' }, { name: service.title, path: `/services/${service.slug}` }]}
            />
            <div className="pf pf-pp pf-svc" ref={racine}>
                <section className="pf-cadre" data-zone={service.title}>
                    <div className="pf-pp-tete">
                        <Link href="/services" className="pf-pp-retour mono" data-apparait>← tarifs.txt</Link>
                        <p className="mono" data-apparait style={{ '--r': 1 }}>
                            {t('offre', 'offer')} {String(service.position || 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {forfait ? t('forfait', 'package') : t('suivi', 'ongoing')}
                        </p>
                        <h1 data-apparait style={{ '--r': 2 }}>{service.title}<span style={{ color: 'var(--accent)' }}>.</span></h1>
                        {service.excerpt && <p className="chapo" data-apparait style={{ '--r': 3 }}>{service.excerpt}</p>}
                    </div>

                    <dl className="pf-cas-meta" data-apparait style={{ gridTemplateColumns: `repeat(${meta.length}, 1fr)` }}>
                        {meta.map(([k, v, accent]) => <div key={k}><dt className="mono">{k}</dt><dd className={accent ? 'accent' : ''}>{v}</dd></div>)}
                    </dl>

                    {echelle.length > 1 && (
                        <div className="pf-echelle" data-apparait style={{ '--r': 1 }}>
                            <div className="pf-groupe-tete">
                                <p className="mono">{t('Où se situe cette offre', 'Where this offer sits')}</p>
                                <Regle t={t} />
                            </div>
                            <ul data-anime>
                                {echelle.map((s, i) => {
                                    const seg = segment(s);
                                    if (!seg) return null;
                                    const ici = s.slug === service.slug;
                                    return (
                                        <li key={s.slug} className={ici ? 'ici' : ''} style={{ '--r': i }}>
                                            {ici ? <span className="nom">{s.title}</span> : <Link className="nom" href={`/services/${s.slug}`}>{s.title}</Link>}
                                            <span className={`pf-of-barre${seg.ouvert ? ' ouvert' : ''}`} style={{ '--a': `${seg.a}%`, '--b': `${seg.b}%` }} aria-hidden="true"><i /></span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}

                    <div className="pf-cas-corps pf-svc-corps">
                        <aside className="pf-cas-cote">
                            <div className="pf-svc-tarif" data-apparait>
                                <p className="mono">{t('Tarif', 'Price')}</p>
                                <strong>{formatPrice(service, en)}</strong>
                                <p className="note">
                                    {isOnQuote(service)
                                        ? t('Prix établi sur devis selon le périmètre, après un échange offert de 20 minutes.', 'Priced on quote, depending on scope, after a free 20-minute call.')
                                        : t('Prix final fixé sur devis, après un échange offert de 20 minutes.', 'Final price set by quote, after a free 20-minute call.')}
                                </p>
                                <a className="pf-cta" href={WHATSAPP(message)} target="_blank" rel="noopener noreferrer">
                                    {t('En parler sur WhatsApp', 'Chat on WhatsApp')}<span aria-hidden="true">→</span>
                                </a>
                                <Link className="pf-lien" href="/contact">{t('Formulaire de contact', 'Contact form')}</Link>
                            </div>
                            {stack.length > 0 && (
                                <div data-apparait style={{ '--r': 1 }}>
                                    <p className="mono">{t('Inclus · outils', 'Included · tools')}</p>
                                    <ul className="pf-puces mono notranslate" translate="no">{stack.map((x) => <li key={x}>{x}</li>)}</ul>
                                </div>
                            )}
                            <div data-apparait style={{ '--r': 2 }}>
                                <p className="mono">{t('Conditions', 'Terms')}</p>
                                <Conditions t={t} en={en} compact />
                            </div>
                        </aside>
                        <div className="pf-cas-texte" data-apparait style={{ '--r': 1 }}>
                            {service.description_markdown ? <Markdown>{service.description_markdown}</Markdown> : <p>{service.excerpt}</p>}
                        </div>
                    </div>

                    <Methode t={t} en={en} titre={<>{t('Comment ça se ', 'How it ')}<span className="pf-script">{t('passe', 'goes')}</span>.</>} />

                    {otherServices.length > 0 && (
                        <div className="pf-groupe pf-autres">
                            <div className="pf-groupe-tete pf-autres-tete" data-apparait>
                                <p className="mono">{t('Autres offres', 'Other offers')}</p>
                                <Link className="pf-lien" href="/services">{t('Toutes les offres', 'All offers')} →</Link>
                            </div>
                            <ul className="pf-offres">
                                {otherServices.map((s, i) => <LigneOffre key={s.slug} s={s} i={i} t={t} en={en} />)}
                            </ul>
                        </div>
                    )}
                </section>
            </div>
        </BlueprintLayout>
    );
}
