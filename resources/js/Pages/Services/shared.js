// Éléments communs aux pages Services (liste et fiche)

/** Lien WhatsApp avec un message pré-rempli. */
export const WHATSAPP = (message) => `https://wa.me/237676383986?text=${encodeURIComponent(message)}`;

const amount = (value) => new Intl.NumberFormat('fr-FR').format(Number(value)).replace(/[\u202f\u00a0\s]/g, '\u00a0');

/**
 * Tarif lisible, sans coupure au milieu d'un montant :
 * « 150 000 – 350 000 FCFA », « dès 1 500 000 FCFA », « 30 000 – 80 000 FCFA / mois ».
 */
export function formatPrice(service, en = false) {
    const { base_price: min, price_max: max, price_unit: unit } = service;

    if (!Number(min)) return en ? 'On quote' : 'Sur devis';

    const range = Number(max)
        // espace normale après le tiret : si la fourchette doit passer à la ligne, elle le fait là, sans décalage
        ? `${amount(min)}\u00a0– ${amount(max)}\u00a0FCFA`
        : `${en ? 'from' : 'dès'}\u00a0${amount(min)}\u00a0FCFA`;

    if (!unit) return range;

    const units = { mois: en ? 'month' : 'mois', jour: en ? 'day' : 'jour' };

    return `${range}\u00a0/\u00a0${units[unit] ?? unit}`;
}

/** Une offre sans plafond ni unité (l'app métier) est chiffrée uniquement sur devis. */
export const isOnQuote = (service) => !Number(service.price_max) && !service.price_unit;

/** Conditions appliquées à chaque devis. */
export const CONDITIONS = [
    {
        fr: { title: 'Paiement en 3 temps', text: '50 % d’acompte au démarrage, 30 % à mi-parcours, 20 % à la livraison.' },
        en: { title: 'Payment in 3 steps', text: '50% deposit at kickoff, 30% halfway, 20% on delivery.' },
    },
    {
        fr: { title: '2 séries de corrections', text: 'Incluses dans le prix. Au-delà, chaque modification est facturée.' },
        en: { title: '2 rounds of changes', text: 'Included in the price. Beyond that, each change is billed.' },
    },
    {
        fr: { title: 'Domaine & hébergement', text: 'Facturés à part, ou inclus dans la maintenance.' },
        en: { title: 'Domain & hosting', text: 'Billed separately, or included in maintenance.' },
    },
    {
        fr: { title: 'Devis valable 15 jours', text: 'Le prix et le périmètre sont garantis pendant 15 jours.' },
        en: { title: 'Quote valid 15 days', text: 'Price and scope are guaranteed for 15 days.' },
    },
];

/** Méthode de travail, de la prise de contact au suivi. */
export const PROCESS = [
    {
        fr: { title: 'Échange offert', text: '20 minutes pour comprendre votre besoin, vérifier la faisabilité et poser le cadre.' },
        en: { title: 'Free call', text: '20 minutes to understand your need, check feasibility and set the scope.' },
    },
    {
        fr: { title: 'Devis clair', text: 'Périmètre, délais et prix détaillés par étape. Pas de surprise en cours de route.' },
        en: { title: 'Clear quote', text: 'Scope, timeline and price detailed step by step. No surprises along the way.' },
    },
    {
        fr: { title: 'Développement', text: 'Des livraisons régulières que vous testez au fur et à mesure, sur un serveur de démonstration.' },
        en: { title: 'Development', text: 'Regular deliveries you test as we go, on a staging server.' },
    },
    {
        fr: { title: 'Mise en ligne & suivi', text: 'Déploiement, nom de domaine, sauvegardes, puis accompagnement après le lancement.' },
        en: { title: 'Launch & support', text: 'Deployment, domain, backups, then support after launch.' },
    },
];
