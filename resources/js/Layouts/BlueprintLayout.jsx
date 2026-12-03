import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import './layout.css';
import { Link, usePage } from '@inertiajs/react';
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion';
import ConstructionBackground from '@/Components/ConstructionBackground';
import FondZones from '@/Components/Fond/FondZones';
import AccesRapide from '@/Components/AccesRapide';
import MarqueGeante from '@/Components/Pied/MarqueGeante';
import FondCodePied from '@/Components/Pied/FondCodePied';
import CursorFollower from '@/Components/ui/cursor-follower';
import { useLanguage } from '@/Context/LanguageContext';
import LanguageSwitcher from '@/Components/LanguageSwitcher';

// piedRevele : la page glisse et découvre le pied de page resté collé en bas (styles dans accueil-dev.css)
export default function BlueprintLayout({ children, piedRevele = false }) {
    const { url } = usePage();
    const [sombre, setSombre] = useState(false);              // mode réellement affiché (classe .dark sur <html>)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [showCookieBanner, setShowCookieBanner] = useState(false);
    const [hoveredLink, setHoveredLink] = useState(null);
    const [navScrolled, setNavScrolled] = useState(false);
    // Au scroll, la barre descend se ranger en bas de l'écran et se réduit au logo + menu
    const [docked, setDocked] = useState(false);
    const [descente, setDescente] = useState(0);
    const navRef = useRef(null);
    const headerRef = useRef(null);
    const { scrollY } = useScroll();

    useMotionValueEvent(scrollY, 'change', (y) => {
        setNavScrolled(y > 20);
        setDocked(y > 140);
    });

    // Distance du haut vers le bas de l'écran (recalculée au redimensionnement)
    useEffect(() => {
        const calculer = () => {
            const haut = navRef.current?.getBoundingClientRect().height || 52;
            const marge = window.innerWidth >= 640 ? 16 : 12;
            setDescente(window.innerHeight - haut - marge * 2);
        };
        calculer();
        window.addEventListener('resize', calculer);
        return () => window.removeEventListener('resize', calculer);
    }, []);

    // Le menu se ferme quand la barre change de place, à Échap et au clic à côté
    useEffect(() => { setIsMobileMenuOpen(false); }, [docked]);
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const echap = (e) => e.key === 'Escape' && setIsMobileMenuOpen(false);
        const dehors = (e) => headerRef.current && !headerRef.current.contains(e.target) && setIsMobileMenuOpen(false);
        window.addEventListener('keydown', echap);
        window.addEventListener('pointerdown', dehors);
        return () => { window.removeEventListener('keydown', echap); window.removeEventListener('pointerdown', dehors); };
    }, [isMobileMenuOpen]);
    const { lang, changeLanguage, t } = useLanguage() || { lang: 'fr', changeLanguage: () => {}, t: (k) => k };

    useEffect(() => {
        setSombre(document.documentElement.classList.contains('dark'));
        if (!localStorage.getItem('cookie_consent')) setShowCookieBanner(true);
        // sans choix enregistré, le site suit le mode de l'appareil, y compris s'il change
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const suivre = (e) => {
            if (localStorage.getItem('theme')) return;
            document.documentElement.classList.toggle('dark', e.matches);
            setSombre(e.matches);
        };
        mq.addEventListener('change', suivre);
        return () => mq.removeEventListener('change', suivre);
    }, []);

    const handleCookieConsent = (accepted) => {
        localStorage.setItem('cookie_consent', accepted ? 'accepted' : 'declined');
        setShowCookieBanner(false);
    };

    // Bascule clair / sombre : le nouveau mode s'étend en cercle depuis le bouton jusqu'à couvrir tout le site
    const basculerTheme = (e) => {
        const versSombre = !document.documentElement.classList.contains('dark');
        const appliquer = () => {
            document.documentElement.classList.toggle('dark', versSombre);
            localStorage.setItem('theme', versSombre ? 'dark' : 'light');
            flushSync(() => setSombre(versSombre));
        };
        const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || calme) { appliquer(); return; }
        const b = e?.currentTarget?.getBoundingClientRect();
        const x = b ? b.left + b.width / 2 : window.innerWidth / 2;
        const y = b ? b.top + b.height / 2 : 0;
        const rayon = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const transition = document.startViewTransition(appliquer);
        transition.ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rayon}px at ${x}px ${y}px)`] },
                { duration: 950, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
            );
        }).catch(() => {});
    };

    const navLinks = [
        { name: t('nav_projects') || 'Projets', href: '/projects' },
        { name: t('nav_services') || 'Services', href: '/services' },
        { name: t('nav_about') || 'À propos', href: '/about' },
        { name: t('nav_blog') || 'Blog', href: '/blog' },
        { name: t('nav_contact') || 'Contact', href: '/contact', isButton: true },
    ];

    const isActive = (href) => {
        if (href === '/' && url === '/') return true;
        if (href !== '/' && url.startsWith(href)) return true;
        return false;
    };

    return (
        <div className="min-h-screen bg-blueprint-white dark:bg-blueprint-darkNight text-blueprint-textDark dark:text-blueprint-textLight font-sans transition-colors duration-300 flex flex-col relative">
            {/* Global Architectural Background */}
            <ConstructionBackground />
            <CursorFollower />
            {/* accès rapide : photo + réseaux, au milieu du bord droit */}
            <AccesRapide lang={lang} />
            
            {/* Header : barre carrée en haut ; au scroll, elle descend se ranger en bas et se réduit au logo + menu */}
            <motion.header
                ref={headerRef}
                className={`fixed top-3 sm:top-4 inset-x-0 z-50 flex px-3 pointer-events-none font-["Space_Grotesk",system-ui,sans-serif] ${docked ? 'justify-start sm:justify-center' : 'justify-center'}`}
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: docked ? descente : 0 }}
                transition={{ y: { duration: 0.8, ease: [0.65, 0, 0.2, 1] }, opacity: { duration: 0.4 } }}
            >
                <div
                    className="pointer-events-auto relative w-full transition-[max-width] duration-700 ease-[cubic-bezier(0.65,0,0.2,1)]"
                    style={{ maxWidth: docked ? 224 : 768 }}
                >
                    <nav ref={navRef} className={`flex items-center justify-between gap-2 pl-4 sm:pl-5 pr-1.5 py-1.5 rounded-none border transition-[background-color,box-shadow,border-color] duration-500 backdrop-blur-xl ${
                        navScrolled || isMobileMenuOpen
                            ? 'bg-white/85 dark:bg-[#0A0D13]/85 border-neutral-200/80 dark:border-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.25)]'
                            : 'bg-white/50 dark:bg-white/[0.04] border-neutral-200/50 dark:border-white/[0.06]'
                    }`}>
                        {/* Logo : point cyan + MR DIM'S */}
                        <Link href="/" className="group flex items-center gap-2 shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
                            <motion.span
                                className="w-2.5 h-2.5 bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.7)]"
                                animate={{ rotate: docked ? 45 : 0 }}
                                whileHover={{ rotate: 90 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                            />
                            <span className="notranslate font-bold text-sm tracking-wider text-neutral-900 dark:text-white uppercase whitespace-nowrap" translate="no">Mr Dim's</span>
                        </Link>

                        {/* Onglets : seulement en haut, sur grand écran */}
                        <div
                            className={`hidden md:flex items-center overflow-hidden transition-[opacity,max-width] duration-500 ${docked ? 'opacity-0 max-w-0 pointer-events-none' : 'opacity-100 max-w-[520px]'}`}
                            onMouseLeave={() => setHoveredLink(null)}
                            aria-hidden={docked}
                        >
                            {navLinks.filter(l => !l.isButton).map((link) => {
                                const highlighted = hoveredLink ? hoveredLink === link.href : isActive(link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        tabIndex={docked ? -1 : undefined}
                                        onMouseEnter={() => setHoveredLink(link.href)}
                                        className={`relative px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-300 ${
                                            isActive(link.href) || hoveredLink === link.href
                                                ? 'text-neutral-900 dark:text-white'
                                                : 'text-neutral-500 dark:text-neutral-400'
                                        }`}
                                    >
                                        {highlighted && (
                                            <motion.span
                                                layoutId="nav-indicator"
                                                className="absolute inset-0 rounded-none bg-neutral-900/[0.06] dark:bg-white/10"
                                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                            />
                                        )}
                                        <span className="relative">{link.name}</span>
                                        {isActive(link.href) && (
                                            <span className="absolute left-1/2 -bottom-0.5 w-1 h-1 -translate-x-1/2 bg-cyan-500" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-1">
                            {/* Langue, thème, contact : en haut seulement ; une fois en bas, ils passent dans le menu */}
                            {!docked && (
                                <>
                                    <LanguageSwitcher />
                                    <BoutonTheme theme={sombre ? 'dark' : 'light'} lang={lang} onClick={basculerTheme} />
                                    <Link
                                        href="/contact"
                                        className="group hidden md:inline-flex items-center gap-1.5 ml-1 pl-4 pr-3 py-2 rounded-none bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold uppercase tracking-wider overflow-hidden relative"
                                    >
                                        <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                        <span className="relative">Contact</span>
                                        <svg className="relative w-3.5 h-3.5 group-hover:rotate-45 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
                                        </svg>
                                    </Link>
                                </>
                            )}

                            {/* Menu : deux tirets qui se croisent (toujours visible une fois la barre en bas) */}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className={`${docked ? 'flex' : 'flex md:hidden'} w-9 h-9 flex-col items-center justify-center gap-1.5 rounded-none bg-neutral-900 dark:bg-white`}
                                aria-label={isMobileMenuOpen ? (lang === 'en' ? 'Close menu' : 'Fermer le menu') : (lang === 'en' ? 'Open menu' : 'Ouvrir le menu')}
                                aria-expanded={isMobileMenuOpen}
                            >
                                <motion.span className="block w-4 h-[2px] bg-white dark:bg-neutral-900" animate={isMobileMenuOpen ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
                                <motion.span className="block w-4 h-[2px] bg-white dark:bg-neutral-900" animate={isMobileMenuOpen ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
                            </button>
                        </div>
                    </nav>

                    {/* Menu : sous la barre quand elle est en haut, au-dessus quand elle est en bas */}
                    <div className={`absolute w-[min(92vw,360px)] ${docked ? 'bottom-full mb-2 left-0 sm:left-1/2 sm:-translate-x-1/2' : 'top-full mt-2 left-1/2 -translate-x-1/2'}`}>
                        <AnimatePresence>
                            {isMobileMenuOpen && (
                                <motion.div
                                    className={`p-3 rounded-none border border-neutral-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0A0D13]/95 backdrop-blur-xl shadow-2xl ${docked ? 'origin-bottom' : 'origin-top'}`}
                                    initial={{ opacity: 0, scale: 0.95, y: docked ? 12 : -10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: docked ? 12 : -10 }}
                                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    {navLinks.map((link, i) => (
                                        <motion.div
                                            key={link.href}
                                            initial={{ opacity: 0, y: docked ? -10 : 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.05 + i * 0.05, duration: 0.35 }}
                                        >
                                            <Link
                                                href={link.href}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className={`flex items-center justify-between px-4 py-3 rounded-none text-2xl font-bold uppercase tracking-tight hover:bg-neutral-900/[0.04] dark:hover:bg-white/5 ${
                                                    isActive(link.href) ? 'text-cyan-500' : 'text-neutral-900 dark:text-white'
                                                }`}
                                            >
                                                {link.name}
                                                <span className="font-mono text-xs text-neutral-400">0{i + 1}</span>
                                            </Link>
                                        </motion.div>
                                    ))}
                                    {docked && (
                                        <div className="mt-2 pt-3 px-2 border-t border-neutral-200/80 dark:border-white/10 flex items-center justify-between">
                                            <LanguageSwitcher versLeHaut />
                                            <BoutonTheme theme={sombre ? 'dark' : 'light'} lang={lang} onClick={basculerTheme} />
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.header>

            {/* Réserve la place du header flottant */}
            <div className="h-16 sm:h-20 shrink-0" />

            {/* Main Content Area */}
            <main className={`relative z-10 flex-grow w-full overflow-x-clip font-sans ${piedRevele ? 'pf-main' : ''}`}>
                {/* Marges teintées par section + inspection des boutons (toutes les pages) */}
                <FondZones />
                {children}
            </main>

            {/* Footer Exactement comme Barthel (Nwabo Franck) - Style Architectural Encadré avec 4 Coins + */}
            <footer className={`relative bg-white dark:bg-[#070A11] text-neutral-900 dark:text-neutral-100 font-["Space_Grotesk",system-ui,sans-serif] z-10 py-4 sm:py-5 overflow-hidden ${piedRevele ? 'pied-revele' : ''}`}>
                {/* écran de code en fond, incliné, très pâle, début flou */}
                <FondCodePied />
                {/* pleine largeur de l'écran, avec une petite marge pour ne pas toucher les bords */}
                <div className="relative z-[1] w-full px-3 sm:px-4">
                    
                    {/* CADRE ARCHITECTURAL AVEC 4 COINS + (Exactement comme la capture de Barthel) */}
                    <div className="relative border border-neutral-200 dark:border-neutral-800 p-8 sm:p-12 md:p-14">
                        
                        {/* 4 COINS ARCHITECTURAUX AVEC + */}
                        <span className="absolute -top-2.5 -left-2 text-sm font-['JetBrains_Mono',ui-monospace,monospace] font-bold text-neutral-900 dark:text-white select-none z-20">+</span>
                        <span className="absolute -top-2.5 -right-2 text-sm font-['JetBrains_Mono',ui-monospace,monospace] font-bold text-neutral-900 dark:text-white select-none z-20">+</span>
                        <span className="absolute -bottom-2.5 -left-2 text-sm font-['JetBrains_Mono',ui-monospace,monospace] font-bold text-neutral-900 dark:text-white select-none z-20">+</span>
                        <span className="absolute -bottom-2.5 -right-2 text-sm font-['JetBrains_Mono',ui-monospace,monospace] font-bold text-neutral-900 dark:text-white select-none z-20">+</span>

                        {/* Grille principale en 3 colonnes comme sur la capture */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start mb-10 relative z-10">
                            
                            {/* Colonne 1 (Gauche) : Logo Stylisé, Bio et Boutons Sociaux Carrés (GitHub, X, Instagram, Facebook, Mail) */}
                            <div className="md:col-span-5 space-y-4">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-5 h-5 bg-neutral-900 dark:bg-white flex items-center justify-center relative rounded-none">
                                        <span className="w-2 h-2 bg-cyan-500 absolute -bottom-0.5 -right-0.5"></span>
                                    </div>
                                    <h3 translate="no" className="notranslate text-base font-bold tracking-tight text-neutral-900 dark:text-white uppercase">
                                        Mr Dim's Dev
                                    </h3>
                                </div>
                                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm">
                                    <span translate="no" className="notranslate font-semibold text-neutral-700 dark:text-neutral-200">Franck Dimitri Kouongme Mbouom</span>, développeur Full-Stack à Yaoundé spécialisé en Laravel, React et TypeScript. Je conçois des applications web utiles, rapides et maintenables.
                                </p>

                                {/* Boutons Sociaux en Carrés Épurés : GitHub, X, Instagram, Facebook, Mail */}
                                <div className="flex flex-wrap items-center gap-2 pt-2">
                                    <a 
                                        href="https://github.com/Franck-Dimitri" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-700 dark:text-neutral-300 flex items-center justify-center rounded-none transition-colors"
                                        title="GitHub"
                                    >
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                    </a>
                                    <a 
                                        href="https://x.com/mrdimsdev?s=11" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-700 dark:text-neutral-300 flex items-center justify-center rounded-none transition-colors"
                                        title="X (Twitter)"
                                    >
                                        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                                    </a>
                                    <a 
                                        href="https://www.instagram.com/mrdimsdev?stkn=bGlndjk5enFyYm8%3D&utm_source=qr" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-700 dark:text-neutral-300 flex items-center justify-center rounded-none transition-colors"
                                        title="Instagram"
                                    >
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                                    </a>
                                    <a 
                                        href="https://www.facebook.com/share/19szWdHnMt/?mibextid=wwXIfr" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-700 dark:text-neutral-300 flex items-center justify-center rounded-none transition-colors"
                                        title="Facebook"
                                    >
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                    </a>
                                    <a 
                                        href="mailto:contact@mrdims.dev" 
                                        className="w-9 h-9 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-700 dark:text-neutral-300 flex items-center justify-center rounded-none transition-colors"
                                        title="Email"
                                    >
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                                    </a>
                                </div>
                            </div>

                            {/* Colonne 2 (Centre) : NAVIGATION */}
                            <div className="md:col-span-3 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white font-['JetBrains_Mono',ui-monospace,monospace]">
                                    NAVIGATION
                                </h4>
                                <ul className="space-y-2 text-xs sm:text-sm">
                                    <li>
                                        <Link href="/about" className="text-neutral-500 dark:text-neutral-400 hover:text-cyan-500 transition-colors">
                                            À propos
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/services" className="text-neutral-500 dark:text-neutral-400 hover:text-cyan-500 transition-colors">
                                            Services
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/projects" className="text-neutral-500 dark:text-neutral-400 hover:text-cyan-500 transition-colors">
                                            Projets
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/blog" className="text-neutral-500 dark:text-neutral-400 hover:text-cyan-500 transition-colors">
                                            Blog
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/contact" className="text-neutral-500 dark:text-neutral-400 hover:text-cyan-500 transition-colors">
                                            Contact
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Colonne 3 (Droite) : DISPONIBILITE */}
                            <div className="md:col-span-4 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white font-['JetBrains_Mono',ui-monospace,monospace]">
                                    DISPONIBILITE
                                </h4>
                                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">
                                    Ouvert aux missions freelance, collaborations et opportunités produit.
                                </p>
                                <div className="pt-2">
                                    <Link 
                                        href="/contact" 
                                        className="inline-flex items-center px-5 py-2.5 border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-transparent hover:border-cyan-500 text-neutral-800 dark:text-neutral-200 hover:text-cyan-500 font-semibold text-xs rounded-none transition-colors uppercase tracking-wider"
                                    >
                                        Me contacter
                                    </Link>
                                </div>
                            </div>

                        </div>

                        {/* MR DIM'S géant : lettres qui montent au scroll, vague au survol */}
                        <MarqueGeante />

                        {/* Ligne inférieure de Copyright & Hébergement */}
                        <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                            <p>© {new Date().getFullYear()} <span translate="no" className="notranslate">Mr Dim's Dev</span>. Tous droits réservés.</p>
                            <a
                                href="https://kennhosting.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Hébergé et sécurisé par Kenn Hosting"
                                className="opacity-90 hover:opacity-100 transition-opacity"
                            >
                                <img
                                    src="/images/kenn-hosting.webp"
                                    alt="Hosted and secured by Kenn Hosting"
                                    width="160"
                                    height="40"
                                    loading="lazy"
                                    className="h-10 w-auto"
                                />
                            </a>
                        </div>

                    </div>
                </div>
            </footer>

            {/* bulle des cookies : fixe en bas à gauche (au-dessus de la barre rangée sur mobile), ne prend aucune place dans la page */}
            <AnimatePresence>
                {showCookieBanner && (
                    <motion.aside
                        role="dialog"
                        aria-live="polite"
                        aria-label={lang === 'en' ? 'Cookies' : 'Cookies'}
                        className="bulle-cookies"
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.6 } }}
                        exit={{ opacity: 0, y: 18, transition: { duration: 0.3 } }}
                    >
                        <p className="bulle-cookies-tete"><i aria-hidden="true" /><span>cookies.txt</span></p>
                        <p className="bulle-cookies-texte">
                            {lang === 'en'
                                ? 'Only essential cookies, to measure visits and improve the site. Nothing else.'
                                : 'Uniquement des cookies essentiels, pour mesurer les visites et améliorer le site. Rien d’autre.'}
                        </p>
                        <div className="bulle-cookies-actions">
                            <button type="button" className="oui" onClick={() => handleCookieConsent(true)}>{lang === 'en' ? 'Accept' : 'Accepter'}</button>
                            <button type="button" className="non" onClick={() => handleCookieConsent(false)}>{lang === 'en' ? 'Decline' : 'Refuser'}</button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Bouton clair / sombre (utilisé dans la barre en haut et dans le menu quand la barre est en bas) */
function BoutonTheme({ theme, lang, onClick }) {
    return (
        <button
            onClick={onClick}
            className="w-9 h-9 flex items-center justify-center rounded-none text-neutral-500 hover:text-cyan-500 hover:bg-neutral-900/[0.06] dark:hover:bg-white/10 transition-colors"
            title={lang === 'en' ? 'Toggle theme' : 'Changer le thème'}
            aria-label={lang === 'en' ? 'Toggle theme' : 'Changer le thème'}
        >
            <motion.svg key={theme} className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
                {theme === 'dark' ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                )}
            </motion.svg>
        </button>
    );
}
