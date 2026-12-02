import React, { useEffect, useRef, useState } from 'react';
import './fond-zones.css';

/*
 * Fond « zones » : délimite la page comme un plan, sans lignes ni pointillés.
 *  - Deux traits droits verticaux bordent la colonne de contenu ; un trait horizontal marque le début de chaque section.
 *  - Contre chaque trait, une bande étroite teintée (ton alterné par section).
 *  - Dans la bande gauche, le numéro et le nom de la section, en vertical, qui restent visibles pendant le défilement ;
 *    dans la bande droite, sa hauteur en pixels.
 *  - Au survol d'un bouton ou d'un lien d'action : une zone d'inspection (comme les outils de développement) avec ses
 *    dimensions.
 *
 * À placer comme premier enfant de <main> (position relative). Fonctionne sur toutes les pages : les sections sont
 * trouvées seules ; `data-zone="Nom"` sur une section remplace le nom tiré de son titre.
 */
const INSPECTABLES = [
    'main button', 'main a.pf-cta', 'main a.pf-btn', 'main a.pf-lien',
    'main a[class*="px-"][class*="py-"]', 'header a[href="/contact"]', '[data-inspecter]',
].join(',');

export default function FondZones({ largeur = 1360, margeMin = 32, selecteur = 'section' }) {
    const ref = useRef(null);
    const boite = useRef(null);
    const [zones, setZones] = useState([]);
    const [marge, setMarge] = useState(0);

    // Zones : une par section de premier niveau
    useEffect(() => {
        const couche = ref.current;
        const main = couche?.parentElement;
        if (!main) return undefined;
        let image = 0;
        const mesurer = () => {
            cancelAnimationFrame(image);
            image = requestAnimationFrame(() => {
                const m = main.getBoundingClientRect();
                // colonne = largeur au plus, avec au moins `margeMin` de chaque côté ; pas de marge sur petit écran
                const w = main.clientWidth;
                setMarge(w < 1024 ? 0 : Math.floor(Math.max(margeMin, (w - largeur) / 2)));
                const sections = [...main.querySelectorAll(selecteur)].filter((s) => !s.parentElement.closest(selecteur));
                setZones(sections.map((s, i) => {
                    const r = s.getBoundingClientRect();
                    // titre de la section ; ses blocs enfants sont séparés par un espace (« Franck » + « Dimitri »)
                    const h = s.querySelector('h1, h2');
                    const titre = (h && (h.children.length ? [...h.children].map((c) => c.textContent).join(' ') : h.textContent))?.replace(/\s+/g, ' ').trim();
                    return { haut: Math.round(r.top - m.top), h: Math.round(r.height), nom: s.dataset.zone || titre?.slice(0, 32) || `Section ${i + 1}` };
                }).filter((z) => z.h > 80));
            });
        };
        mesurer();
        document.fonts?.ready.then(mesurer);
        const ro = new ResizeObserver(mesurer);
        ro.observe(main);
        const mo = new MutationObserver(mesurer);
        mo.observe(main, { childList: true });
        return () => { cancelAnimationFrame(image); ro.disconnect(); mo.disconnect(); };
    }, [largeur, margeMin, selecteur]);

    // Inspection des boutons au survol (souris seulement)
    useEffect(() => {
        const b = boite.current;
        if (!b) return undefined;
        const etiquette = b.querySelector('span');
        let cible = null;
        const placer = () => {
            if (!cible) return;
            const r = cible.getBoundingClientRect();
            Object.assign(b.style, { left: `${r.left - 6}px`, top: `${r.top - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
            etiquette.textContent = `${cible.dataset.inspecter || cible.tagName.toLowerCase()} · ${Math.round(r.width)} × ${Math.round(r.height)}`;
        };
        const survol = (e) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            const el = e.target.closest?.(INSPECTABLES) || null;
            if (el === cible) return;
            cible = el;
            if (el) { placer(); b.classList.add('vu'); } else b.classList.remove('vu');
        };
        const defile = () => cible && placer();
        document.addEventListener('pointerover', survol);
        window.addEventListener('scroll', defile, { passive: true });
        return () => { document.removeEventListener('pointerover', survol); window.removeEventListener('scroll', defile); };
    }, []);

    return (
        <>
            <div ref={ref} className="fond-zones" aria-hidden="true" style={{ '--marge': `${marge}px` }}>
                {marge >= 8 && <><i className="fz-col g" /><i className="fz-col d" /></>}
                {marge >= 8 && zones.map((z, i) => (
                    <div key={`${i}-${z.nom}`} className={`fz-zone${i % 2 ? ' pair' : ''}`} style={{ top: z.haut, height: z.h }}>
                        {i > 0 && <i className="fz-sep" />}
                        {marge >= 30 && <div className="fz-g"><span className="fz-nom">{String(i + 1).padStart(2, '0')} — {z.nom}</span></div>}
                        {marge >= 30 && <div className="fz-d"><span className="fz-mesure">{z.h} px</span></div>}
                    </div>
                ))}
            </div>
            <div ref={boite} className="fz-inspecteur" aria-hidden="true"><span /></div>
        </>
    );
}
