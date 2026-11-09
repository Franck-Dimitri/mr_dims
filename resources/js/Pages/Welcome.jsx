import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Mail, MessageCircle, MonitorSmartphone, Rocket, Server } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import IntroLoader from '@/Components/Home/IntroLoader';
import { getAutoLang } from '@/lib/translate';
import ParticlePortrait from '@/Components/Home/ParticlePortrait';
import { EASE, Magnetic, Reveal, ScrollWords, SplitReveal, SpotlightCard } from '@/Components/Home/Motion';

const WHATSAPP = 'https://wa.me/237676383986?text=Bonjour%20Franck';
const EMAIL = 'franckdimitri009@gmail.com';

const GithubIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
);

const LinkedinIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
);

const formatTechStack = (tech) => {
    if (!tech) return ['Laravel', 'React'];
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') {
        try { return JSON.parse(tech); }
        catch (e) { return tech.split(',').map(s => s.trim()); }
    }
    return ['Laravel', 'React'];
};

function Corners({ className = 'text-cyan-500' }) {
    return (
        <>
            <span className={`absolute -top-2 -left-1.5 text-xs font-mono font-bold leading-none select-none z-20 ${className}`}>+</span>
            <span className={`absolute -top-2 -right-1.5 text-xs font-mono font-bold leading-none select-none z-20 ${className}`}>+</span>
            <span className={`absolute -bottom-2 -left-1.5 text-xs font-mono font-bold leading-none select-none z-20 ${className}`}>+</span>
            <span className={`absolute -bottom-2 -right-1.5 text-xs font-mono font-bold leading-none select-none z-20 ${className}`}>+</span>
        </>
    );
}

function SectionLabel({ index, children }) {
    return (
        <div className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-5 sm:mb-6">
            <span>[{index}]</span>
            <motion.span
                className="h-px w-12 bg-cyan-500 origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE }}
            />
            <span>{children}</span>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* HERO                                                                */
/* ------------------------------------------------------------------ */

function RotatingRole({ lang }) {
    const roles = lang === 'en'
        ? ['robust APIs', 'fluid interfaces', 'SaaS in production', 'solid architectures']
        : ['des APIs robustes', 'des interfaces fluides', 'des SaaS en production', 'des architectures solides'];
    const [i, setI] = useState(0);
    // Sous Google Translate, le texte qui tourne ne serait plus traduit : on garde une phrase fixe
    const translated = getAutoLang();

    useEffect(() => {
        if (translated) return;
        const id = setInterval(() => setI(v => (v + 1) % roles.length), 2400);
        return () => clearInterval(id);
    }, [roles.length]);

    return (
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-3 text-xl sm:text-2xl md:text-3xl font-bold text-neutral-500 dark:text-neutral-400">
            <span>{lang === 'en' ? 'I build' : 'Je construis'}</span>
            <span className="relative inline-flex overflow-hidden h-[1.35em]">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={roles[i]}
                        className="text-neutral-900 dark:text-white whitespace-nowrap"
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        exit={{ y: '-100%', opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        {roles[i]}
                        <span className="text-cyan-500">.</span>
                    </motion.span>
                </AnimatePresence>
            </span>
        </div>
    );
}

const CHIPS = [
    { label: 'Laravel', pos: '-left-4 sm:-left-10 top-8', dur: 5 },
    { label: 'React', pos: '-right-3 sm:-right-8 top-1/3', dur: 6 },
    { label: 'TypeScript', pos: '-left-6 sm:-left-14 bottom-20', dur: 7 },
    { label: 'Docker', pos: '-right-2 sm:-right-6 bottom-16', dur: 5.5 },
];

function HeroPortrait({ lang }) {
    const reduce = useReducedMotion();
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 90, damping: 18 });
    const sy = useSpring(my, { stiffness: 90, damping: 18 });
    const rotateY = useTransform(sx, [-0.5, 0.5], [-5, 5]);
    const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4]);

    const onMove = (e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
    };

    return (
        <div
            className="relative mx-auto w-[260px] sm:w-[340px] lg:w-[380px] [perspective:1200px]"
            onMouseMove={onMove}
            onMouseLeave={() => { mx.set(0); my.set(0); }}
        >
            <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative">
                {/* Halo */}
                <motion.div
                    className="absolute -inset-8 rounded-full bg-cyan-500/15 blur-3xl"
                    animate={reduce ? undefined : { opacity: [0.4, 0.8, 0.4], scale: [0.95, 1.05, 0.95] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* Portrait en particules */}
                <div className="relative aspect-[4/5]">
                    <ParticlePortrait gap={5} />
                </div>

                {/* Coins du cadre */}
                <div className="absolute -top-1 -left-1 w-5 h-5 border-t-2 border-l-2 border-cyan-500" />
                <div className="absolute -top-1 -right-1 w-5 h-5 border-t-2 border-r-2 border-cyan-500" />
                <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-2 border-l-2 border-cyan-500" />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-2 border-r-2 border-cyan-500" />

                {/* Badge circulaire qui tourne */}
                <motion.div
                    className="absolute -top-12 -right-8 sm:-top-14 sm:-right-14 z-30 w-24 h-24 sm:w-32 sm:h-32"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.4, type: 'spring', stiffness: 200, damping: 14 }}
                >
                    <motion.svg
                        viewBox="0 0 100 100"
                        className="w-full h-full"
                        animate={reduce ? undefined : { rotate: 360 }}
                        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                    >
                        <defs>
                            <path id="hero-badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                        </defs>
                        <circle cx="50" cy="50" r="49" className="fill-white dark:fill-[#0A0E17] stroke-cyan-500/40" strokeWidth="0.6" />
                        <text translate="no" className="notranslate fill-neutral-900 dark:fill-white font-mono" fontSize="7.6" fontWeight="700" letterSpacing="1.1">
                            <textPath href="#hero-badge-circle">
                                {lang === 'en' ? "MR DIM'S • FULL STACK DEV • AVAILABLE • " : "MR DIM'S • FULL STACK DEV • DISPONIBLE • "}
                            </textPath>
                        </text>
                    </motion.svg>
                    <span className="absolute inset-0 m-auto w-4 h-4 bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.8)]" />
                </motion.div>

                {/* Puces techno flottantes */}
                {CHIPS.map((chip, i) => (
                    <motion.span
                        key={chip.label}
                        translate="no"
                        className={`notranslate absolute ${chip.pos} z-20 px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-white/90 dark:bg-[#0A0E17]/90 backdrop-blur border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 shadow-lg`}
                        style={{ transform: 'translateZ(60px)' }}
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={reduce
                            ? { opacity: 1, scale: 1 }
                            : { opacity: 1, scale: 1, y: [0, -10, 0] }}
                        transition={{
                            opacity: { delay: 1.2 + i * 0.15, duration: 0.5 },
                            scale: { delay: 1.2 + i * 0.15, type: 'spring', stiffness: 260, damping: 14 },
                            y: { delay: 1.6, duration: chip.dur, repeat: Infinity, ease: 'easeInOut' },
                        }}
                    >
                        <span className="text-cyan-500 mr-1">●</span>{chip.label}
                    </motion.span>
                ))}
            </motion.div>
        </div>
    );
}

function KineticWord({ text, delay = 0 }) {
    return text.split('').map((char, i) => (
        <motion.span
            key={i}
            className={`inline-block cursor-default ${char === "'" ? 'text-cyan-500' : ''}`}
            initial={{ y: 90, opacity: 0, rotate: 12, filter: 'blur(12px)' }}
            animate={{
                y: 0, opacity: 1, rotate: 0, filter: 'blur(0px)',
                transition: { duration: 1, ease: EASE, delay: delay + i * 0.07 },
            }}
            whileHover={{ y: -18, rotate: -4, color: '#06b6d4', transition: { type: 'spring', stiffness: 400, damping: 10 } }}
        >
            {char}
        </motion.span>
    ));
}

function Hero({ lang }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '30%']);
    const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-12%']);
    const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

    // Halo qui suit la souris dans le hero
    const mx = useMotionValue(-1000);
    const my = useMotionValue(-1000);
    const sx = useSpring(mx, { stiffness: 60, damping: 20 });
    const sy = useSpring(my, { stiffness: 60, damping: 20 });
    const spotlight = useTransform([sx, sy], ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(6,182,212,0.13), transparent 70%)`);

    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
    };

    return (
        <section
            ref={ref}
            onMouseMove={onMove}
            className="relative min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center overflow-hidden border-b border-neutral-200/80 dark:border-neutral-800/80"
        >
            {!reduce && <motion.div className="absolute inset-0 pointer-events-none" style={{ background: spotlight }} />}

            <div className="bp-container py-16 relative z-10">
                <div className="grid lg:grid-cols-12 gap-16 lg:gap-8 items-center">
                    <motion.div style={{ y: textY, opacity }} className="lg:col-span-7">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: EASE }}
                            className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 border border-cyan-500/30 bg-cyan-500/10 font-mono text-[11px] font-bold uppercase tracking-widest text-blueprint-bluePrimary dark:text-blueprint-cyan"
                        >
                            <span className="relative flex w-2 h-2">
                                <span className="absolute inline-flex w-full h-full bg-cyan-500 opacity-75 animate-ping" />
                                <span className="relative inline-flex w-2 h-2 bg-cyan-500" />
                            </span>
                            {lang === 'en' ? 'Available for projects' : 'Disponible pour missions'}
                        </motion.div>

                        <h1 aria-label="Mr Dim's" translate="no" className="notranslate font-black uppercase tracking-tighter leading-[0.85] text-neutral-900 dark:text-white text-[clamp(4.25rem,14vw,10.5rem)]">
                            <span className="block"><KineticWord text="MR" delay={0.1} /></span>
                            <span className="flex items-baseline">
                                <KineticWord text="DIM'S" delay={0.3} />
                                <motion.span
                                    className="inline-block w-[0.14em] h-[0.14em] ml-[0.06em] bg-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.7)]"
                                    initial={{ scale: 0, rotate: 0 }}
                                    animate={{ scale: 1, rotate: 180 }}
                                    transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 12 }}
                                />
                            </span>
                        </h1>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
                            className="mt-8"
                        >
                            <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.15em] sm:tracking-[0.25em] text-cyan-600 dark:text-cyan-400 mb-3">
                                Full Stack Engineer — Laravel · React
                            </p>
                            <RotatingRole lang={lang} />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
                            className="mt-10 flex flex-wrap items-center gap-4"
                        >
                            <Magnetic>
                                <a
                                    href="#projets"
                                    className="group relative inline-flex items-center gap-3 px-7 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden"
                                >
                                    <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                    <span className="relative">{lang === 'en' ? 'See my work' : 'Voir mes projets'}</span>
                                    <ArrowDownRight className="relative w-4 h-4 group-hover:rotate-[-45deg] transition-transform duration-500" />
                                </a>
                            </Magnetic>
                            <Magnetic>
                                <a
                                    href="#contact"
                                    className="inline-flex items-center gap-2 px-7 py-4 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-900 dark:text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors"
                                >
                                    {lang === 'en' ? "Let's talk" : 'Me contacter'}
                                </a>
                            </Magnetic>
                        </motion.div>
                    </motion.div>

                    <motion.div style={{ y: photoY }} className="lg:col-span-5">
                        <HeroPortrait lang={lang} />
                    </motion.div>
                </div>
            </div>

            <motion.a
                href="#manifeste"
                aria-label="Scroll"
                style={{ opacity }}
                className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-neutral-400"
            >
                <span className="w-5 h-8 border border-neutral-400 flex justify-center pt-1.5">
                    <motion.span
                        className="w-1 h-1.5 bg-cyan-500"
                        animate={reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.2, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                </span>
                Scroll
            </motion.a>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* EXPERTISE                                                           */
/* ------------------------------------------------------------------ */

function Expertise({ lang }) {
    const pillars = [
        {
            icon: Server,
            tag: 'Back-end',
            title: lang === 'en' ? 'Architecture & APIs' : 'Architecture & APIs',
            line: lang === 'en' ? 'Laravel, databases, payments.' : 'Laravel, bases de données, paiements.',
        },
        {
            icon: MonitorSmartphone,
            tag: 'Front-end',
            title: lang === 'en' ? 'Fluid interfaces' : 'Interfaces fluides',
            line: lang === 'en' ? 'React, Inertia, motion, every screen.' : 'React, Inertia, motion, tous écrans.',
        },
        {
            icon: Rocket,
            tag: 'DevOps',
            title: lang === 'en' ? 'Ship & scale' : 'Déployer & tenir',
            line: lang === 'en' ? 'Docker, CI/CD, Linux VPS.' : 'Docker, CI/CD, Linux VPS.',
        },
    ];

    return (
        <section className="bp-section border-b border-neutral-200/80 dark:border-neutral-800/80">
            <div className="bp-container">
                <div className="flex items-end justify-between gap-6">
                    <SectionLabel index="01">{lang === 'en' ? 'What I do' : 'Ce que je fais'}</SectionLabel>
                    <Link href="/services" className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-5 sm:mb-6">
                        Services
                        <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform duration-300" />
                    </Link>
                </div>
                <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mt-6 sm:mt-10">
                    {pillars.map((p, i) => (
                        <Reveal key={p.tag} delay={i * 0.12}>
                            <SpotlightCard className="h-full p-8 bg-white dark:bg-[#0A0E17] border border-neutral-200 dark:border-neutral-800 hover:border-cyan-500/50 transition-colors duration-500">
                                <div className="flex items-start justify-between">
                                    <motion.div
                                        whileHover={{ rotate: -12, scale: 1.1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                                        className="w-12 h-12 flex items-center justify-center border border-cyan-500/40 text-cyan-500"
                                    >
                                        <p.icon className="w-6 h-6" />
                                    </motion.div>
                                    <span className="text-6xl font-black text-transparent [-webkit-text-stroke:1px_rgba(115,115,115,0.35)] group-hover:[-webkit-text-stroke:1px_rgb(6,182,212)] transition-all duration-500">
                                        0{i + 1}
                                    </span>
                                </div>
                                <p className="mt-10 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{p.tag}</p>
                                <h3 className="mt-2 text-xl font-black uppercase tracking-tight text-neutral-900 dark:text-white group-hover:translate-x-1 transition-transform duration-500">
                                    {p.title}
                                </h3>
                                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{p.line}</p>
                            </SpotlightCard>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* PROJETS — cartes empilées au scroll                                 */
/* ------------------------------------------------------------------ */

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const STACK_OFFSET = 34;

function StackCard({ project, i, total, progress, lang }) {
    const reduce = useReducedMotion();
    const steps = Math.max(total - 1, 1);
    // Décalage et réduction par carte, ajustés pour que la pile reste lisible jusqu'à 6 projets
    const offset = Math.min(STACK_OFFSET, 120 / steps);
    const shrink = Math.min(0.06, 0.25 / steps);
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

    // arrive : 0 → 1 quand la carte monte ; depth : nombre de cartes posées par-dessus
    const arrive = useTransform(progress, p => (i === 0 ? 1 : clamp(p * steps - (i - 1), 0, 1)));
    const depth = useTransform(progress, p => clamp(p * steps - i, 0, total - 1 - i));

    const y = useTransform([arrive, depth], ([a, d]) => (1 - a) * vh * 1.1 - d * offset);
    const rotate = useTransform(arrive, a => (reduce ? 0 : (1 - a) * 8));
    const scale = useTransform(depth, d => 1 - d * shrink);
    const dim = useTransform(depth, d => Math.min(d * 0.35, 0.6));
    const imgScale = useTransform(arrive, a => 1.3 - a * 0.3);

    const techStack = formatTechStack(project.tech_stack);
    const cover = project.cover_image || (project.images && project.images[0]) || null;

    return (
        <motion.div
            style={{ y, rotate, scale, zIndex: i + 1, top: (total - 1) * offset }}
            className="absolute inset-x-0 bottom-0 origin-top will-change-transform"
        >
            <div className="relative h-full bg-white dark:bg-[#0A0E17] border border-neutral-200 dark:border-neutral-800 shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.35)] overflow-hidden">
                <div className="flex flex-col md:grid md:grid-cols-5 h-full">
                    <Link href={`/projects/${project.slug}`} className="group relative md:col-span-3 h-[45%] md:h-full shrink-0 overflow-hidden bg-neutral-100 dark:bg-[#111622]">
                        {cover ? (
                            <motion.img src={cover} alt={project.title} style={{ scale: imgScale }} className="absolute inset-0 w-full h-full object-cover object-top" />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-neutral-400">[ NO PREVIEW ]</div>
                        )}
                        <div className="absolute inset-0 bg-cyan-500/0 group-hover:bg-cyan-500/10 transition-colors duration-500" />
                        {project.category && (
                            <span className="absolute top-4 left-4 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider bg-neutral-950/85 text-white border border-white/20">
                                {project.category}
                            </span>
                        )}
                    </Link>

                    <div className="md:col-span-2 p-6 sm:p-9 flex flex-col min-h-0">
                        <span className="font-mono text-xs font-bold text-cyan-500">
                            {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                        </span>
                        <h3 className="mt-3 text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none text-neutral-900 dark:text-white line-clamp-3">
                            {project.title}
                        </h3>
                        {project.excerpt && (
                            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2 md:line-clamp-3">{project.excerpt}</p>
                        )}
                        <div className="flex flex-wrap gap-1.5 mt-4">
                            {techStack.slice(0, 4).map((tech) => (
                                <span key={tech} translate="no" className="notranslate px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300">
                                    {tech}
                                </span>
                            ))}
                        </div>
                        <div className="mt-auto pt-5 flex items-center gap-5 font-mono text-xs font-bold uppercase">
                            <Link href={`/projects/${project.slug}`} className="group inline-flex items-center gap-2 text-neutral-900 dark:text-white hover:text-cyan-500 transition-colors">
                                {lang === 'en' ? 'Case study' : 'Étude de cas'}
                                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                            {project.live_url && (
                                <a href={project.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-neutral-500 hover:text-cyan-500 transition-colors">
                                    <span className="w-1.5 h-1.5 bg-cyan-500 animate-pulse" />
                                    Live
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* Assombrit les cartes recouvertes */}
                <motion.div className="absolute inset-0 bg-[#070A10] pointer-events-none" style={{ opacity: dim }} />
            </div>
        </motion.div>
    );
}

function Projects({ projects, lang }) {
    const ref = useRef(null);
    const list = (projects || []).slice(0, 6);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    // La pile finale reste visible sur les 20 derniers % du scroll
    const progress = useTransform(scrollYProgress, v => Math.min(v / 0.8, 1));
    const [active, setActive] = useState(0);

    useMotionValueEvent(progress, 'change', (p) => {
        setActive(Math.round(p * Math.max(list.length - 1, 0)));
    });

    const header = (
        <div className="flex items-end justify-between gap-6">
            <div>
                <SectionLabel index="02">{lang === 'en' ? 'Selected work' : 'Réalisations'}</SectionLabel>
                <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-neutral-900 dark:text-white">
                    <SplitReveal text={lang === 'en' ? 'In production' : 'En production'} inView stagger={0.03} />
                </h2>
            </div>
            <div className="flex flex-col items-end gap-3">
                {list.length > 1 && (
                    <div className="flex gap-1.5">
                        {list.map((_, k) => (
                            <motion.span
                                key={k}
                                className="h-1 bg-cyan-500"
                                animate={{ width: k === active ? 28 : 8, opacity: k <= active ? 1 : 0.3 }}
                                transition={{ duration: 0.4, ease: EASE }}
                            />
                        ))}
                    </div>
                )}
                <Link href="/projects" className="group hidden sm:inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    {lang === 'en' ? 'All projects' : 'Tous les projets'}
                    <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform duration-300" />
                </Link>
            </div>
        </div>
    );

    if (list.length === 0) {
        return (
            <section id="projets" className="bp-section border-b border-neutral-200/80 dark:border-neutral-800/80">
                <div className="bp-container">
                    {header}
                    <div className="py-16 text-center font-mono text-xs text-neutral-500">[ {lang === 'en' ? 'COMING SOON' : 'BIENTÔT'} ]</div>
                </div>
            </section>
        );
    }

    return (
        <section
            id="projets"
            ref={ref}
            style={{ height: `${100 + list.length * 90}vh` }}
            className="dark relative bg-[#030405]"
        >
            <div className="sticky top-0 h-[100svh] flex flex-col pt-24 sm:pt-28 pb-6 sm:pb-10 overflow-hidden">
                <div className="bp-container mb-8 sm:mb-12">{header}</div>
                <div className="relative flex-1 bp-container">
                    <div className="relative h-full">
                        {list.map((project, i) => (
                            <StackCard
                                key={project.id}
                                project={project}
                                i={i}
                                total={list.length}
                                progress={progress}
                                lang={lang}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* BLOG                                                                */
/* ------------------------------------------------------------------ */

function Writing({ blogs, lang }) {
    if (!blogs || blogs.length === 0) return null;

    return (
        <section className="bp-section border-b border-neutral-200/80 dark:border-neutral-800/80">
            <div className="bp-container">
                <div className="flex items-end justify-between gap-6 bp-section-head">
                    <SectionLabel index="03">{lang === 'en' ? 'Writing' : 'Écrits'}</SectionLabel>
                    <Link href="/blog" className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-4">
                        Blog
                        <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform duration-300" />
                    </Link>
                </div>
                <div className="border-t border-neutral-200 dark:border-neutral-800">
                    {blogs.slice(0, 3).map((blog, i) => (
                        <Reveal key={blog.id} delay={i * 0.08} y={20}>
                            <Link
                                href={`/blog/${blog.slug}`}
                                className="group relative flex items-center gap-6 py-7 px-2 sm:px-4 border-b border-neutral-200 dark:border-neutral-800 overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-cyan-500/[0.07] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                <time className="relative hidden sm:block w-28 shrink-0 font-mono text-xs text-neutral-400">
                                    {blog.published_at
                                        ? new Date(blog.published_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
                                        : ''}
                                </time>
                                <h3 className="relative flex-1 text-lg sm:text-2xl font-bold text-neutral-900 dark:text-white group-hover:translate-x-2 group-hover:text-cyan-500 transition-all duration-500">
                                    {blog.title}
                                </h3>
                                <ArrowUpRight className="relative w-6 h-6 shrink-0 text-neutral-400 group-hover:text-cyan-500 group-hover:rotate-45 transition-all duration-500" />
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* CONTACT                                                             */
/* ------------------------------------------------------------------ */

function TalkMarquee({ lang }) {
    const reduce = useReducedMotion();
    const word = lang === 'en' ? "LET'S TALK" : 'PARLONS-EN';
    const row = Array.from({ length: 6 });
    return (
        <div className="overflow-hidden py-6 border-y border-neutral-200 dark:border-neutral-800 select-none" aria-hidden="true">
            <motion.div
                className="flex w-max"
                animate={reduce ? undefined : { x: ['0%', '-50%'] }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            >
                {[0, 1].map(k => (
                    <div key={k} className="flex">
                        {row.map((_, i) => (
                            <span key={i} className="px-6 text-5xl sm:text-7xl font-black uppercase tracking-tighter whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(115,115,115,0.5)] odd:text-neutral-900 odd:dark:text-white odd:[-webkit-text-stroke:0]">
                                {word} <span className="text-cyan-500">✦</span>
                            </span>
                        ))}
                    </div>
                ))}
            </motion.div>
        </div>
    );
}

function Contact({ lang }) {
    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
        name: '',
        email: '',
        message: '',
        platform_origin: 'web',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/contact', { preserveScroll: true, onSuccess: () => reset() });
    };

    const input = 'w-full px-0 py-3 bg-transparent border-0 border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-base placeholder:text-neutral-400 focus:border-cyan-500 focus:ring-0 transition-colors';

    const links = [
        { icon: MessageCircle, label: 'WhatsApp', href: WHATSAPP },
        { icon: Mail, label: 'Email', href: `mailto:${EMAIL}` },
        { icon: GithubIcon, label: 'GitHub', href: 'https://github.com/Franck-Dimitri' },
        { icon: LinkedinIcon, label: 'LinkedIn', href: 'https://linkedin.com/in/franck-dimitri-kouongme' },
    ];

    return (
        <section id="contact" className="dark relative bg-[#030405] text-white bp-section">
            <TalkMarquee lang={lang} />

            <div className="bp-container mt-20 grid lg:grid-cols-2 gap-16">
                <div>
                    <SectionLabel index="04">Contact</SectionLabel>
                    <h2 className="text-4xl sm:text-6xl lg:text-5xl font-black uppercase tracking-tighter leading-[0.95] text-neutral-900 dark:text-white">
                        <SplitReveal text={lang === 'en' ? 'Got a project?' : 'Un projet ?'} inView className="block" />
                        <SplitReveal text={lang === 'en' ? "Let's build it." : 'Construisons-le.'} inView delay={0.3} className="block text-cyan-500" />
                    </h2>
                    <Reveal delay={0.2}>
                        <p className="mt-6 text-base sm:text-lg leading-relaxed text-neutral-500 dark:text-neutral-400">
                            {lang === 'en' ? 'Reply within 24h.' : 'Réponse sous 24h.'}
                        </p>
                    </Reveal>

                    <div className="mt-10 flex flex-wrap gap-3">
                        {links.map((l, i) => (
                            <Reveal key={l.label} delay={0.1 + i * 0.08} y={20}>
                                <Magnetic strength={0.3}>
                                    <a
                                        href={l.href}
                                        target={l.href.startsWith('http') ? '_blank' : undefined}
                                        rel="noreferrer"
                                        className="group inline-flex items-center gap-2 px-4 py-3 border border-neutral-200 dark:border-neutral-800 hover:border-cyan-500 hover:bg-cyan-500 hover:text-white text-neutral-700 dark:text-neutral-300 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-300"
                                    >
                                        <l.icon className="w-4 h-4" />
                                        {l.label}
                                    </a>
                                </Magnetic>
                            </Reveal>
                        ))}
                    </div>
                </div>

                <Reveal delay={0.15}>
                    <form onSubmit={submit} className="relative p-7 sm:p-10 bg-white dark:bg-[#0A0E17] border border-neutral-200 dark:border-neutral-800 flex flex-col gap-7">
                        <Corners />
                        <AnimatePresence>
                            {recentlySuccessful && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 bg-cyan-500/10 border border-cyan-500/30 text-blueprint-bluePrimary dark:text-blueprint-cyan text-xs font-mono font-bold uppercase tracking-wider"
                                >
                                    {lang === 'en' ? 'Message sent ✓' : 'Message envoyé ✓'}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div>
                            <input type="text" required value={data.name} onChange={e => setData('name', e.target.value)} placeholder={lang === 'en' ? 'Your name' : 'Votre nom'} className={input} />
                            {errors.name && <p className="mt-1 text-xs text-red-500 font-mono">{errors.name}</p>}
                        </div>
                        <div>
                            <input type="email" required value={data.email} onChange={e => setData('email', e.target.value)} placeholder="Email" className={input} />
                            {errors.email && <p className="mt-1 text-xs text-red-500 font-mono">{errors.email}</p>}
                        </div>
                        <div>
                            <textarea rows="3" required value={data.message} onChange={e => setData('message', e.target.value)} placeholder={lang === 'en' ? 'Tell me about your project' : 'Parlez-moi de votre projet'} className={`${input} resize-none`} />
                            {errors.message && <p className="mt-1 text-xs text-red-500 font-mono">{errors.message}</p>}
                        </div>

                        <Magnetic strength={0.2} className="self-start">
                            <button
                                type="submit"
                                disabled={processing}
                                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden disabled:opacity-50"
                            >
                                <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                <span className="relative">{processing ? '...' : (lang === 'en' ? 'Send' : 'Envoyer')}</span>
                                <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                            </button>
                        </Magnetic>
                    </form>
                </Reveal>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

// Intro : décidée avant l'affichage par un script inline (resources/views/app.blade.php)
// qui pose la classe "intro-pending" sur <html> : jamais pour les robots, pas lors d'une
// navigation interne, et pas plus d'une fois toutes les 30 minutes.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
let introCheckedThisLoad = false;

export default function Welcome({ projects = [], blogs = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const [showIntro, setShowIntro] = useState(false);
    const [heroKey, setHeroKey] = useState(0);

    useIsoLayoutEffect(() => {
        if (introCheckedThisLoad) return;
        introCheckedThisLoad = true;
        if (document.documentElement.classList.contains('intro-pending')) setShowIntro(true);
    }, []);

    const finishIntro = () => {
        document.documentElement.classList.remove('intro-pending');
        setShowIntro(false);
        // Rejoue l'entrée du hero maintenant qu'il est visible
        setHeroKey(k => k + 1);
    };

    return (
        <BlueprintLayout>
            <AnimatePresence>
                {showIntro && <IntroLoader key="intro" onFinish={finishIntro} />}
            </AnimatePresence>

            <SEO
                title="Mr Dim's — Franck Dimitri Kouongme Mbouom, Ingénieur Logiciel Full Stack à Yaoundé"
                description="Mr Dim's, c'est Franck Dimitri Kouongme Mbouom, ingénieur logiciel Full Stack à Yaoundé (Cameroun) : applications web Laravel et React, paiements Mobile Money et déploiement."
            />

            <MotionConfig reducedMotion="user">
                <Hero key={heroKey} lang={lang} />

                <section id="manifeste" className="dark relative bg-[#030405] py-28 sm:py-40">
                    <div className="bp-container max-w-5xl">
                        <ScrollWords
                            className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1] text-neutral-900 dark:text-white"
                            text={lang === 'en'
                                ? 'I turn ideas into fast, solid web products, ready for production.'
                                : 'Je transforme des idées en produits web rapides, solides et prêts pour la production.'}
                            highlight={lang === 'en' ? ['fast', 'solid', 'production'] : ['rapides', 'solides', 'production']}
                        />
                    </div>
                </section>

                <Expertise lang={lang} />
                <Projects projects={projects} lang={lang} />
                <Writing blogs={blogs} lang={lang} />
                <Contact lang={lang} />
            </MotionConfig>

        </BlueprintLayout>
    );
}
