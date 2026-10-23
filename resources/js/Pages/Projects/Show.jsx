import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, X } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, Magnetic, Reveal, SplitReveal } from '@/Components/Home/Motion';
import HoverList from '@/Components/Home/HoverList';
import Markdown from '@/Components/Home/Markdown';

const parseList = (data, fallback = []) => {
    if (!data) return fallback;
    if (Array.isArray(data)) return data;
    try { return JSON.parse(data); } catch (e) { return String(data).split(',').map(s => s.trim()); }
};

function Cover({ src, alt }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.2, 1]);
    const y = useTransform(scrollYProgress, [0, 1], ['-6%', reduce ? '-6%' : '6%']);

    return (
        <motion.div
            ref={ref}
            className="relative aspect-[16/9] overflow-hidden bg-neutral-200 dark:bg-neutral-900"
            initial={{ clipPath: 'inset(12% 8% 12% 8%)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
        >
            <motion.img src={src} alt={alt} style={{ scale, y }} className="absolute inset-0 w-full h-full object-cover object-top" />
        </motion.div>
    );
}

export default function Show({ project, otherProjects = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const [lightbox, setLightbox] = useState(null);

    const stack = parseList(project.tech_stack);
    const images = parseList(project.images);
    const features = parseList(project.key_features);
    const cover = project.cover_image || images[0] || null;
    const gallery = images.filter(img => img !== cover);
    const done = project.end_date ? project.end_date <= new Date().toISOString().split('T')[0] : false;

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && setLightbox(null);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const facts = [
        project.category && { label: en ? 'Type' : 'Type', value: project.category.replace('_', ' ') },
        project.client && { label: 'Client', value: project.client },
        project.development_time && { label: en ? 'Duration' : 'Durée', value: project.development_time },
        { label: en ? 'Status' : 'Statut', value: done ? (en ? 'Delivered' : 'Livré') : (en ? 'In progress' : 'En cours'), accent: true },
    ].filter(Boolean);

    const others = otherProjects.map(p => ({
        key: p.id,
        href: `/projects/${p.slug}`,
        title: p.title,
        meta: p.category?.replace('_', ' ') || '',
        image: p.cover_image || (p.images && p.images[0]) || null,
    }));

    return (
        <BlueprintLayout>
            <SEO
                type="project"
                title={project.title}
                description={project.excerpt || `${project.title}, un projet de Mr Dim's (Franck Dimitri).`}
                image={cover}
                project={{
                    name: project.title,
                    keywords: stack,
                    liveUrl: project.live_url,
                    codeRepository: project.repository_url,
                    dateCreated: project.created_at,
                }}
                breadcrumbs={[{ name: 'Projets', path: '/projects' }, { name: project.title, path: `/projects/${project.slug}` }]}
            />

            <MotionConfig reducedMotion="user">
                {/* En-tête */}
                <section className="pt-14 sm:pt-20 pb-12">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8">
                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                            <Link href="/projects" className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-cyan-500 transition-colors">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                {en ? 'Projects' : 'Projets'}
                            </Link>
                        </motion.div>

                        <h1 className={`mt-10 max-w-5xl font-black uppercase tracking-tighter leading-[0.92] text-neutral-900 dark:text-white ${project.title.length > 32 ? 'text-[clamp(2.25rem,5vw,4.25rem)]' : 'text-[clamp(2.75rem,8vw,6.5rem)]'}`}>
                            <SplitReveal text={project.title} delay={0.1} stagger={0.02} />
                        </h1>

                        <div className="mt-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
                            {project.excerpt && (
                                <Reveal delay={0.4}>
                                    <p className="max-w-xl text-lg text-neutral-600 dark:text-neutral-400">{project.excerpt}</p>
                                </Reveal>
                            )}
                            <Reveal delay={0.5} className="flex flex-wrap gap-3 shrink-0">
                                {project.live_url && (
                                    <Magnetic>
                                        <a href={project.live_url} target="_blank" rel="noreferrer" className="group relative inline-flex items-center gap-3 px-6 py-3.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden">
                                            <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                            <span className="relative w-1.5 h-1.5 bg-emerald-400 animate-pulse" />
                                            <span className="relative">{en ? 'Live site' : 'Voir le site'}</span>
                                            <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                                        </a>
                                    </Magnetic>
                                )}
                                {project.repository_url && (
                                    <Magnetic>
                                        <a href={project.repository_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-6 py-3.5 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 hover:text-cyan-500 text-neutral-900 dark:text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors">
                                            Code
                                            <ArrowUpRight className="w-4 h-4" />
                                        </a>
                                    </Magnetic>
                                )}
                            </Reveal>
                        </div>
                    </div>
                </section>

                {/* Couverture */}
                {cover && (
                    <section className="max-w-6xl mx-auto px-5 sm:px-8">
                        <button onClick={() => setLightbox(cover)} className="block w-full cursor-zoom-in">
                            <Cover src={cover} alt={project.title} />
                        </button>
                    </section>
                )}

                {/* Contenu + fiche */}
                <section className="py-24">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14">
                        <aside className="lg:col-span-4 lg:order-2">
                            <div className="lg:sticky lg:top-28 space-y-8">
                                <div className="border-t border-neutral-300 dark:border-neutral-800">
                                    {facts.map((f, i) => (
                                        <Reveal key={f.label} delay={i * 0.06} y={14}>
                                            <div className="flex items-baseline justify-between gap-4 py-4 border-b border-neutral-300 dark:border-neutral-800">
                                                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{f.label}</span>
                                                <span className={`text-right font-bold ${f.accent ? (done ? 'text-emerald-500' : 'text-cyan-500') : 'text-neutral-900 dark:text-white'}`}>{f.value}</span>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                                {stack.length > 0 && (
                                    <Reveal delay={0.3} y={14}>
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-3">Stack</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {stack.map(tech => (
                                                <span key={tech} translate="no" className="notranslate px-2.5 py-1 font-mono text-[11px] font-bold uppercase border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-cyan-500 hover:text-cyan-500 transition-colors">
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </Reveal>
                                )}
                            </div>
                        </aside>

                        <Reveal className="lg:col-span-8 lg:order-1">
                            <Markdown>{project.description_markdown}</Markdown>
                        </Reveal>
                    </div>
                </section>

                {/* Fonctionnalités clés */}
                {features.length > 0 && (
                    <section className="dark relative bg-[#030405] py-24">
                        <div className="max-w-6xl mx-auto px-5 sm:px-8">
                            <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white">
                                <SplitReveal text={en ? 'Key features' : 'Points clés'} inView />
                            </h2>
                            <div className="mt-12 border-t border-neutral-800">
                                {features.map((feature, i) => (
                                    <Reveal key={i} delay={Math.min(i * 0.06, 0.4)} y={20}>
                                        <div className="group flex items-start gap-6 sm:gap-10 py-6 border-b border-neutral-800">
                                            <span className="font-mono text-xs font-bold text-cyan-400 pt-1.5">{String(i + 1).padStart(2, '0')}</span>
                                            <p className="flex-1 text-lg sm:text-2xl font-bold text-neutral-300 group-hover:text-white group-hover:translate-x-2 transition-all duration-500">
                                                {typeof feature === 'string' ? feature : feature.title || feature.name}
                                            </p>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* Galerie */}
                {gallery.length > 0 && (
                    <section className="py-24">
                        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid sm:grid-cols-2 gap-5">
                            {gallery.map((img, i) => (
                                <Reveal key={img} delay={(i % 2) * 0.1} className={i % 3 === 0 ? 'sm:col-span-2' : ''}>
                                    <button onClick={() => setLightbox(img)} className="group block w-full aspect-[16/10] overflow-hidden bg-neutral-200 dark:bg-neutral-900 cursor-zoom-in">
                                        <img src={img} alt="" loading="lazy" className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                    </button>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                )}

                {/* Autres projets */}
                {others.length > 0 && (
                    <section className="pb-28 pt-8">
                        <div className="max-w-6xl mx-auto px-5 sm:px-8">
                            <p className="mb-8 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                                {en ? 'More work' : 'Autres projets'}
                            </p>
                            <HoverList items={others} />
                        </div>
                    </section>
                )}

                {/* Lightbox (portail : au-dessus du header) */}
                {typeof document !== 'undefined' && createPortal(<AnimatePresence>
                    {lightbox && (
                        <motion.div
                            className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-10 bg-black/90 backdrop-blur-sm cursor-zoom-out"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setLightbox(null)}
                        >
                            <motion.img
                                src={lightbox}
                                alt=""
                                className="max-w-full max-h-full object-contain"
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                transition={{ duration: 0.4, ease: EASE }}
                            />
                            <button className="absolute top-5 right-5 p-3 text-white/70 hover:text-white" aria-label="Fermer">
                                <X className="w-6 h-6" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>, document.body)}
            </MotionConfig>
        </BlueprintLayout>
    );
}
