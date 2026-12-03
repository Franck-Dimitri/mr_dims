import React, { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { apparition } from '@/effets/apparition';
import { Conditions, estForfait, LigneOffre, Methode, Regle } from '@/Components/Services/Offres';
import { WHATSAPP } from './shared';
import '../../../css/accueil-dev.css';
import '../../../css/projets-pages.css';
import '../../../css/services-pages.css';

/* Liste des services : forfaits posés sur une règle des prix commune, puis suivi (au mois, au jour),
   méthode en quatre étapes, conditions, appel final. */

export default function Index({ services = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const t = (fr, enTxt) => (en ? enTxt : fr);
    const racine = useRef(null);

    const forfaits = services.filter(estForfait);
    const suivi = services.filter((s) => !estForfait(s));

    useEffect(() => apparition(racine.current), []);

    return (
        <BlueprintLayout>
            <SEO
                title="Services de Mr Dim's — Sites, Mobile Money et apps de gestion à Yaoundé"
                description="Six offres de 150 000 FCFA pour un site vitrine à plus de 1 500 000 FCFA pour une app métier : intégration Orange Money et MTN MoMo, boutiques, maintenance et régie. Tarifs et conditions."
                breadcrumbs={[{ name: 'Services', path: '/services' }]}
            />
            <div className="pf pf-pp pf-svc" ref={racine}>
                <section className="pf-cadre" data-zone={t('Offres', 'Offers')}>
                    <div className="pf-pp-tete">
                        <p className="mono" data-apparait>$ cat tarifs.txt · {services.length} {t('offres', 'offers')}</p>
                        <h1 data-apparait style={{ '--r': 1 }}>{t('Des offres claires, des prix ', 'Clear offers, prices ')}<span className="pf-script">{t('écrits', 'in writing')}</span>.</h1>
                        <p className="chapo" data-apparait style={{ '--r': 2 }}>
                            {t('Du site vitrine à l’application métier, avec paiement Orange Money et MTN MoMo. Chaque fourchette est affichée ; le prix final est fixé sur devis après un échange offert.',
                                'From a showcase site to a business app, with Orange Money and MTN MoMo payments. Every range is shown; the final price is set by quote after a free call.')}
                        </p>
                    </div>

                    {forfaits.length > 0 && (
                        <div className="pf-groupe">
                            <div className="pf-groupe-tete" data-apparait>
                                <p className="mono">{t('Forfaits · un projet, un prix', 'Packages · one project, one price')}</p>
                                <Regle t={t} />
                            </div>
                            <ul className="pf-offres">
                                {forfaits.map((s, i) => <LigneOffre key={s.slug} s={s} i={i} t={t} en={en} regle />)}
                            </ul>
                        </div>
                    )}

                    {suivi.length > 0 && (
                        <div className="pf-groupe">
                            <div className="pf-groupe-tete" data-apparait>
                                <p className="mono">{t('Suivi · au mois ou au jour', 'Ongoing · monthly or daily')}</p>
                            </div>
                            <ul className="pf-offres">
                                {suivi.map((s, i) => <LigneOffre key={s.slug} s={s} i={i} t={t} en={en} />)}
                            </ul>
                        </div>
                    )}

                    {services.length === 0 && <p className="mono pf-log-vide">{t('Aucune offre pour le moment.', 'No offer yet.')}</p>}

                    <Methode t={t} en={en} />
                    <Conditions t={t} en={en} />

                    <div className="pf-svc-fin" data-apparait>
                        <div>
                            <p className="mono">{t('Autre besoin', 'Something else')}</p>
                            <h2>{t('Un projet ', 'A ')}<span className="pf-script">{t('sur-mesure', 'custom')}</span>{t(' ?', ' project?')}</h2>
                            <p>{t('Décrivez-le en quelques lignes, on en parle 20 minutes : c’est offert.', 'Describe it in a few lines and we talk for 20 minutes, free of charge.')}</p>
                        </div>
                        <div className="pf-svc-fin-actions">
                            <a className="pf-cta" href={WHATSAPP(t('Bonjour Franck, j’aimerais échanger sur un projet.', 'Hello Franck, I would like to discuss a project.'))} target="_blank" rel="noopener noreferrer">
                                {t('En parler sur WhatsApp', 'Chat on WhatsApp')}<span aria-hidden="true">→</span>
                            </a>
                            <Link className="pf-lien" href="/contact">{t('Formulaire de contact', 'Contact form')}</Link>
                        </div>
                    </div>
                </section>
            </div>
        </BlueprintLayout>
    );
}
