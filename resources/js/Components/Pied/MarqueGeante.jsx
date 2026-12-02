import React, { useEffect, useRef } from 'react';
import './pied.css';

/*
 * « MR DIM'S » géant du pied de page, découpé en lettres :
 *  - au scroll, les lettres montent une à une pendant que le pied de page entre à l'écran (--p de 0 à 1) ;
 *  - au survol, une vague soulève les lettres proches du curseur et les teinte en cyan (--l par lettre, amorti).
 * Mouvement réduit : lettres en place, sans vague.
 */
const TEXTE = 'MR DIM’S';

export default function MarqueGeante() {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const lettres = [...el.querySelectorAll('.lettre')];
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--p', '1'); return undefined; }
        let souris = null, image, avant = performance.now();
        const levee = lettres.map(() => 0);
        const bouger = (e) => { if (e.pointerType === 'mouse') souris = e.clientX; };
        const sortir = () => { souris = null; };
        el.addEventListener('pointermove', bouger);
        el.addEventListener('pointerleave', sortir);
        const tic = (t) => {
            const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
            const r = el.getBoundingClientRect();
            if (r.top < innerHeight && r.bottom > 0) {
                // part du mot réellement découverte : sous le bas de l'écran ou sous la page qui le recouvre (pied collé)
                const main = document.querySelector('main');
                const couvert = Math.max(r.top, main ? main.getBoundingClientRect().bottom : -Infinity);
                const visible = (Math.min(r.bottom, innerHeight) - couvert) / r.height;
                const p = Math.min(1, Math.max(0, visible * 1.25));
                el.style.setProperty('--p', p.toFixed(3));
                lettres.forEach((l, i) => {
                    let cible = 0;
                    if (souris !== null) { const b = l.getBoundingClientRect(); cible = Math.max(0, 1 - Math.abs(souris - (b.left + b.width / 2)) / 240); }
                    levee[i] += (cible - levee[i]) * (1 - Math.exp(-10 * dt));
                    l.style.setProperty('--l', levee[i].toFixed(3));
                });
            }
            image = requestAnimationFrame(tic);
        };
        image = requestAnimationFrame(tic);
        return () => { cancelAnimationFrame(image); el.removeEventListener('pointermove', bouger); el.removeEventListener('pointerleave', sortir); };
    }, []);

    return (
        <p ref={ref} className="marque-geante-anim notranslate" translate="no" aria-label="Mr Dim’s">
            {[...TEXTE].map((c, i) => (
                <span key={i} className={`lettre${c === ' ' ? ' espace' : ''}`} style={{ '--i': i }} aria-hidden="true">{c === ' ' ? ' ' : c}</span>
            ))}
        </p>
    );
}
