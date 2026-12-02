import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';

/*
 * Barre de discussion de l'accueil : une barre de saisie et son bouton, les questions prêtes centrées au-dessus ;
 * les réponses s'affichent directement dans la section, sans fenêtre ni historique (les deux derniers échanges seulement).
 * Les réponses sont construites à partir des vraies données de la page (projets, articles, services, liens) ; la
 * question libre est reconnue par mots-clés (pas de modèle d'IA branché pour l'instant).
 * Selon le sujet, la réponse s'accompagne d'une pile d'images (projets, articles), des liens réseaux et du bouton de
 * contact, de la photo et du lien vers « À propos », ou de la liste des services.
 */
const RESEAUX = [
    ['WhatsApp', 'https://wa.me/237676383986?text=Bonjour%20Franck'],
    ['E-mail', 'mailto:franckdimitri009@gmail.com'],
    ['GitHub', 'https://github.com/Franck-Dimitri'],
    ['LinkedIn', 'https://www.linkedin.com/in/franck-dimitri-kouongme'],
    ['X', 'https://x.com/mrdimsdev'],
    ['Instagram', 'https://www.instagram.com/mrdimsdev'],
];

const SUJETS = [
    ['projets', /projet|réalis|realis|portfolio|travaux|client|case|work|project/i],
    ['blog', /blog|article|écri|ecri|lire|post|note/i],
    ['services', /service|offre|prix|tarif|co[uû]t|combien|pack|price|budget/i],
    ['contact', /contact|joindre|whats|mail|appel|t[ée]l[ée]phone|r[ée]seau|linkedin|reach|call/i],
    ['parcours', /parcours|qui|about|propos|exp[ée]rience|profil|toi|vous [eê]tes|who|cv/i],
    ['stack', /stack|techno|langage|laravel|react|outil|tech/i],
    ['dispo', /dispo|libre|quand|d[ée]lai|availab|start|commencer/i],
];
const reconnaitre = (q) => (SUJETS.find(([, re]) => re.test(q)) || ['inconnu'])[0];

const prix = (n, lang) => Number(n).toLocaleString(lang === 'en' ? 'en' : 'fr-FR', { maximumFractionDigits: 0 });

export default function Discussion({ lang = 'fr', projets = [], blogs = [], services = [] }) {
    const t = (fr, en) => (lang === 'en' ? en : fr);
    const questions = [
        ['projets', t('Vos projets ?', 'Your projects?')],
        ['parcours', t('Votre parcours ?', 'Your background?')],
        ['services', t('Vos services ?', 'Your services?')],
        ['blog', t('Le blog ?', 'The blog?')],
        ['contact', t('Vous contacter ?', 'Contact you?')],
    ];
    const [echanges, setEchanges] = useState([]);                              // { id, q, sujet, ...réponse, ecrit, mots }
    const [saisie, setSaisie] = useState('');
    const [occupe, setOccupe] = useState(false);
    const minuteurs = useRef([]);
    const suivant = useRef(0);

    useEffect(() => () => minuteurs.current.forEach(clearTimeout), []);
    useEffect(() => { setEchanges([]); }, [lang]);

    const reponse = (sujet) => {
        const avecImage = projets.filter((p) => p.cover_image);
        switch (sujet) {
            case 'projets': return { texte: t(`Voici ${Math.min(4, avecImage.length)} projets livrés de bout en bout. Cliquez sur une image pour le détail.`, `Here are ${Math.min(4, avecImage.length)} projects delivered end to end. Click an image for details.`), pile: avecImage.slice(0, 4).map((p) => ({ image: p.cover_image, titre: p.nom, lien: `/projects/${p.slug}` })), lien: ['/projects', t('Tous les projets', 'All projects')] };
            case 'blog': return { texte: t('Mes derniers articles : produit, code et entrepreneuriat.', 'My latest articles: product, code and entrepreneurship.'), pile: blogs.filter((b) => b.image).slice(0, 4).map((b) => ({ image: b.image, titre: b.title, lien: `/blog/${b.slug}` })), lien: ['/blog', t('Tous les articles', 'All articles')] };
            case 'services': return { texte: t('Des offres claires, du site vitrine à l’application sur mesure. Prix de départ :', 'Clear offers, from showcase sites to custom apps. Starting prices:'), services: services.slice(0, 4), lien: ['/services', t('Tous les services', 'All services')] };
            case 'contact': return { texte: t('Le plus rapide : WhatsApp, réponse sous 24 h. Sinon, choisissez votre canal.', 'Fastest: WhatsApp, reply within 24 h. Or pick your channel.'), reseaux: true };
            case 'parcours': return { texte: t('Franck Dimitri, alias Mr Dim’s : développeur full stack depuis plus de 3 ans. Laravel, React, paiements Mobile Money et mise en production.', 'Franck Dimitri, aka Mr Dim’s: full stack developer for 3+ years. Laravel, React, Mobile Money payments and production deployment.'), profil: true, lien: ['/about', t('Mon parcours', 'My story')] };
            case 'stack': return { texte: t('Laravel, React, Inertia et TypeScript au quotidien ; MySQL ou PostgreSQL ; Docker et serveurs Linux pour la production.', 'Laravel, React, Inertia and TypeScript daily; MySQL or PostgreSQL; Docker and Linux servers for production.') };
            case 'dispo': return { texte: t('Oui, je prends de nouveaux projets. Écrivez-moi, je réponds sous 24 h.', 'Yes, I’m taking new projects. Write to me, I reply within 24 h.'), reseaux: true };
            default: return { texte: t('Je n’ai pas bien compris. Essayez : projets, parcours, services, blog ou contact.', 'I didn’t quite get that. Try: projects, background, services, blog or contact.') };
        }
    };

    const maj = (id, champs) => setEchanges((e) => e.map((x) => (x.id === id ? { ...x, ...champs } : x)));
    const demander = (texte, sujet = reconnaitre(texte)) => {
        if (!texte.trim() || occupe) return;
        setOccupe(true);
        const id = ++suivant.current;
        const r = { id, q: texte, sujet, ...reponse(sujet), ecrit: true, mots: 0 };
        setEchanges((e) => [...e, r].slice(-2));                             // pas d'historique : les deux derniers échanges
        setSaisie('');
        const mots = r.texte.split(' ').length;
        const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // « … » puis la réponse s'écrit mot à mot ; les éléments joints arrivent à la fin
        minuteurs.current.push(setTimeout(() => {
            maj(id, { ecrit: false, mots: calme ? mots : 0 });
            if (calme) { setOccupe(false); return; }
            for (let k = 1; k <= mots; k++) {
                minuteurs.current.push(setTimeout(() => { maj(id, { mots: k }); if (k === mots) setOccupe(false); }, k * 34));
            }
        }, calme ? 0 : 700));
    };

    return (
        <div className="pf-chat">
            {/* réponses, directement dans la section */}
            <div className="pf-chat-reponses" aria-live="polite">
                {echanges.map((x) => (
                    <div key={x.id} className="pf-echange">
                        <p className="pf-question mono"><span aria-hidden="true">›</span> {x.q}</p>
                        <Reponse m={x} lang={lang} />
                    </div>
                ))}
            </div>

            <div className="pf-chat-questions">
                {questions.map(([sujet, q]) => (
                    <button key={sujet} type="button" className="mono" disabled={occupe} onClick={() => demander(q, sujet)}>{q}</button>
                ))}
            </div>
            <form className="pf-chat-barre" onSubmit={(e) => { e.preventDefault(); demander(saisie); }}>
                <span className="pf-chat-invite mono" aria-hidden="true">&gt;</span>
                <input value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder={t('Posez votre question : projets, tarifs, délais…', 'Ask anything: projects, pricing, timing…')} aria-label={t('Votre question', 'Your question')} maxLength={160} />
                <button type="submit" disabled={occupe || !saisie.trim()}>{t('Envoyer', 'Send')} <span aria-hidden="true">↵</span></button>
            </form>
        </div>
    );
}

function Reponse({ m, lang }) {
    const t = (fr, en) => (lang === 'en' ? en : fr);
    if (m.ecrit) return <div className="pf-reponse"><span className="pf-points" aria-label={t('En train d’écrire', 'Typing')}><i /><i /><i /></span></div>;
    const mots = m.texte.split(' ');
    const fini = m.mots >= mots.length;
    return (
        <div className="pf-reponse">
            <p>{mots.slice(0, m.mots).join(' ')}{!fini && <span className="pf-curseur" aria-hidden="true" />}</p>
            {fini && (
                <div className="pf-msg-joint">
                    {m.pile?.length > 0 && (
                        <div className="pf-pile-images">
                            {m.pile.map((x, i) => (
                                <Link key={x.lien} href={x.lien} className="pf-pile-carte" style={{ '--i': i, '--n': m.pile.length }} title={x.titre}>
                                    <img src={x.image} alt="" loading="lazy" /><span>{x.titre}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                    {m.services && (
                        <ul className="pf-msg-services">
                            {m.services.map((s) => (
                                <li key={s.slug}><Link href={`/services/${s.slug}`}><strong>{s.title}</strong><span className="mono">{t('dès', 'from')} {prix(s.base_price, lang)} FCFA</span></Link></li>
                            ))}
                        </ul>
                    )}
                    {m.profil && (
                        <div className="pf-msg-profil">
                            <img src="/profile-2026.jpg" alt="" width="64" height="64" />
                            <span><strong className="notranslate" translate="no">Franck Dimitri</strong><span className="mono">Mr Dim’s · full stack</span></span>
                        </div>
                    )}
                    {m.reseaux && (
                        <div className="pf-msg-reseaux">
                            {RESEAUX.map(([nom, url]) => <a key={nom} href={url} target="_blank" rel="noreferrer" className="mono">{nom} ↗</a>)}
                            <a href="#contact" className="pf-cta petit">{t('Démarrer un projet', 'Start a project')}<span aria-hidden="true">→</span></a>
                        </div>
                    )}
                    {m.lien && <Link href={m.lien[0]} className="pf-lien">{m.lien[1]} →</Link>}
                </div>
            )}
        </div>
    );
}
