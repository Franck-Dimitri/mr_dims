import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { animate, motion, MotionConfig, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, Magnetic, Reveal, SplitReveal } from '@/Components/Home/Motion';
import { getAutoLang } from '@/lib/translate';

const STACK = [
    { title: 'Back-end', items: ['PHP 8.4 / Laravel 12', 'APIs REST & Sanctum', 'MySQL & PostgreSQL', 'Redis & Queues'] },
    { title: 'Front-end', items: ['React 19 & TypeScript', 'Inertia.js', 'Tailwind CSS', 'Framer Motion'] },
    { title: 'Infra', items: ['Linux VPS & Nginx', 'Docker', 'GitHub Actions CI/CD', 'Sécurité serveur'] },
];

function CountUp({ to, suffix = '' }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    // Sous Google Translate, React ne peut plus mettre à jour le texte : on affiche la valeur finale
    const translated = getAutoLang();
    const [value, setValue] = useState(translated ? to : 0);

    useEffect(() => {
        if (!inView || translated) return;
        const controls = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: v => setValue(Math.round(v)) });
        return () => controls.stop();
    }, [inView, to]);

    return <span ref={ref}>{value}{suffix}</span>;
}

function Portrait() {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.25, 1]);

    return (
        <motion.div
            ref={ref}
            className="relative aspect-[4/5] overflow-hidden bg-neutral-200 dark:bg-neutral-900 group"
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
        >
            <motion.img
                src="/profile-2026.jpg"
                alt="Franck Dimitri"
                style={{ scale }}
                className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-700"
            />
        </motion.div>
    );
}

export default function About() {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';

    const facts = [
        { label: en ? 'Experience' : 'Expérience', value: <CountUp to={3} suffix="+" />, unit: en ? 'years' : 'ans' },
        { label: en ? 'Role' : 'Rôle', value: <span translate="no" className="notranslate">Full Stack</span> },
        { label: 'Base', value: 'Yaoundé', unit: '/ Remote' },
        { label: en ? 'Status' : 'Statut', value: en ? 'Available' : 'Disponible', accent: true },
    ];

    const steps = en
        ? [['Analyse', 'Understand and scope.'], ['Build', 'Clean, typed architecture.'], ['Audit', 'Tests, speed, security.'], ['Ship', 'Deploy and follow up.']]
        : [['Analyse', 'Comprendre et cadrer.'], ['Build', 'Architecture propre et typée.'], ['Audit', 'Tests, perfs, sécurité.'], ['Livraison', 'Déploiement et suivi.']];

    const lineRef = useRef(null);
    const { scrollYProgress: lineProgress } = useScroll({ target: lineRef, offset: ['start 0.85', 'end 0.6'] });

    return (
        <BlueprintLayout>
            <SEO
                type="profile"
                title="À propos de Mr Dim's (Franck Dimitri Kouongme Mbouom)"
                description="Qui est Mr Dim's ? Kouongme Mbouom Franck Dimitri, ingénieur logiciel Full Stack à Yaoundé (Cameroun) depuis plus de 3 ans : Laravel, React, TypeScript, Docker et Linux."
                image="/profile-2026.jpg"
                breadcrumbs={[{ name: 'À propos', path: '/about' }]}
            />

            <MotionConfig reducedMotion="user">
                {/* Présentation */}
                <section className="relative pt-20 sm:pt-28 pb-24">
                    <div className="bp-container grid lg:grid-cols-12 gap-14 items-end">
                        <div className="lg:col-span-7">
                            <motion.div
                                className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-6"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: EASE }}
                            >
                                <span className="h-px w-12 bg-cyan-500" />
                                {en ? 'About' : 'À propos'}
                            </motion.div>

                            <h1 translate="no" className="notranslate font-black uppercase tracking-tighter leading-[0.88] text-neutral-900 dark:text-white text-[clamp(3.5rem,10vw,8rem)]">
                                <SplitReveal text="Franck" className="block" delay={0.1} />
                                <SplitReveal text="Dimitri" className="block" delay={0.35} />
                            </h1>

                            {/* Nom complet et nom professionnel, en texte visible : c'est ce que lisent Google et les IA */}
                            <Reveal delay={0.55}>
                                <p translate="no" className="notranslate mt-6 font-mono text-xs sm:text-sm font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                                    Kouongme Mbouom Franck Dimitri · alias Mr Dim's
                                </p>
                            </Reveal>

                            <Reveal delay={0.7}>
                                <p className="mt-8 max-w-lg text-lg text-neutral-600 dark:text-neutral-400">
                                    {en
                                        ? 'I design and build reliable web products, from the database to the last pixel.'
                                        : 'Je conçois et développe des produits web fiables, de la base de données au dernier pixel.'}
                                </p>
                            </Reveal>

                            <Reveal delay={0.85}>
                                <div className="mt-10 flex flex-wrap items-center gap-4">
                                    <Magnetic>
                                        <Link
                                            href="/contact"
                                            className="group relative inline-flex items-center gap-3 px-7 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden"
                                        >
                                            <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                            <span className="relative">{en ? "Let's talk" : 'Me contacter'}</span>
                                            <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                                        </Link>
                                    </Magnetic>
                                </div>
                            </Reveal>
                        </div>

                        <div className="lg:col-span-5">
                            <Portrait />
                        </div>
                    </div>

                    {/* Chiffres clés */}
                    <div className="bp-container mt-20">
                    <div className="grid grid-cols-2 md:grid-cols-4 border-t border-neutral-300 dark:border-neutral-800">
                        {facts.map((f, i) => (
                            <Reveal key={f.label} delay={i * 0.1} y={20} className="pt-6 pb-2 pr-4">
                                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{f.label}</p>
                                <p className={`mt-2 text-2xl sm:text-3xl font-black tracking-tight ${f.accent ? 'text-cyan-500' : 'text-neutral-900 dark:text-white'}`}>
                                    {f.value} {f.unit && <span className="text-base font-bold text-neutral-400">{f.unit}</span>}
                                </p>
                            </Reveal>
                        ))}
                    </div>
                    </div>
                </section>

                {/* Stack */}
                <section className="dark relative bg-[#030405] bp-section">
                    <div className="bp-container">
                        <h2 className="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-white">
                            <span translate="no" className="notranslate"><SplitReveal text="Stack" inView /></span>
                        </h2>
                        <div className="mt-16 grid md:grid-cols-3 gap-12 md:gap-8">
                            {STACK.map((col, c) => (
                                <div key={col.title}>
                                    <Reveal delay={c * 0.1} y={20}>
                                        <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400 pb-4 border-b border-neutral-800">
                                            0{c + 1} — {col.title}
                                        </p>
                                    </Reveal>
                                    <ul>
                                        {col.items.map((item, i) => (
                                            <Reveal key={item} as="li" delay={c * 0.1 + i * 0.07} y={16}>
                                                <span className="group flex items-center justify-between py-4 border-b border-neutral-800 text-lg font-bold text-neutral-300 hover:text-white transition-colors cursor-default">
                                                    <span className="group-hover:translate-x-2 transition-transform duration-500">{item}</span>
                                                    <span className="w-1.5 h-1.5 bg-cyan-500 scale-0 group-hover:scale-100 transition-transform duration-300" />
                                                </span>
                                            </Reveal>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Méthode */}
                <section className="bp-section">
                    <div className="bp-container">
                        <h2 className="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-neutral-900 dark:text-white">
                            <SplitReveal text={en ? 'Method' : 'Méthode'} inView />
                        </h2>
                        <div ref={lineRef} className="relative mt-16">
                            <div className="absolute top-0 left-0 right-0 h-px bg-neutral-300 dark:bg-neutral-800" />
                            <motion.div className="absolute top-0 left-0 right-0 h-px bg-cyan-500 origin-left" style={{ scaleX: lineProgress }} />
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
                                {steps.map(([title, line], i) => (
                                    <Reveal key={title} delay={i * 0.12} y={24} className="pt-8">
                                        <span className="font-mono text-xs font-bold text-cyan-500">0{i + 1}</span>
                                        <h3 className="mt-3 text-2xl font-black uppercase tracking-tight text-neutral-900 dark:text-white">{title}</h3>
                                        <p className="mt-2 text-sm text-neutral-500">{line}</p>
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Appel à l'action */}
                <section className="dark relative bg-[#030405] bp-section text-center">
                    <h2 className="text-5xl sm:text-8xl font-black uppercase tracking-tighter leading-[0.9] text-white">
                        <SplitReveal text={en ? 'Got a project?' : 'Un projet ?'} inView className="block" />
                    </h2>
                    <Reveal delay={0.3}>
                        <Magnetic className="mt-12">
                            <Link
                                href="/contact"
                                className="group relative inline-flex items-center gap-3 px-9 py-5 bg-white text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                <span className="relative">{en ? "Let's talk" : 'Parlons-en'}</span>
                                <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                            </Link>
                        </Magnetic>
                    </Reveal>
                </section>
            </MotionConfig>

        </BlueprintLayout>
    );
}
