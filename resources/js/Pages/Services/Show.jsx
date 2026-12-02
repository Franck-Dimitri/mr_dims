import React from 'react';
import { Link } from '@inertiajs/react';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, MessageCircle } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import Markdown from '@/Components/Home/Markdown';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, Magnetic, Reveal, SplitReveal } from '@/Components/Home/Motion';
import { CONDITIONS, formatPrice, isOnQuote, PROCESS, WHATSAPP } from './shared';

export default function Show({ service, otherServices = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const stack = service.tech_stack || [];
    const message = en
        ? `Hello Franck, I'm interested in your service "${service.title}".`
        : `Bonjour Franck, je suis intéressé par votre offre « ${service.title} ».`;

    return (
        <BlueprintLayout>
            <SEO
                title={`${service.title} — Services de Mr Dim's`}
                description={service.excerpt}
                breadcrumbs={[
                    { name: 'Services', path: '/services' },
                    { name: service.title, path: `/services/${service.slug}` },
                ]}
            />

            <MotionConfig reducedMotion="user">
                {/* ── En-tête ── */}
                <section className="pt-14 sm:pt-20 pb-12 sm:pb-16">
                    <div className="bp-container">
                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                            <Link href="/services" className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-cyan-500 transition-colors">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                Services
                            </Link>
                        </motion.div>

                        <h1 className={`mt-10 max-w-5xl font-black uppercase tracking-tighter leading-[0.92] text-neutral-900 dark:text-white ${service.title.length > 32 ? 'text-[clamp(2.25rem,5vw,4.25rem)]' : 'text-[clamp(2.75rem,8vw,6.5rem)]'}`}>
                            <SplitReveal text={service.title} delay={0.1} stagger={0.02} />
                        </h1>

                        {service.audience && (
                            <Reveal delay={0.3}>
                                <p className="mt-8 font-mono text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                                    {en ? 'For' : 'Pour'} : {service.audience}
                                </p>
                            </Reveal>
                        )}

                        {service.excerpt && (
                            <Reveal delay={0.4}>
                                <p className="mt-6 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">{service.excerpt}</p>
                            </Reveal>
                        )}
                    </div>
                </section>

                {/* ── Contenu + fiche ── */}
                <section className="pb-20 sm:pb-28 border-b border-neutral-200/80 dark:border-neutral-800/80">
                    <div className="bp-container grid lg:grid-cols-12 gap-14">
                        <aside className="lg:col-span-4 lg:order-2">
                            <div className="lg:sticky lg:top-28 space-y-8">
                                <Reveal y={14} className="border border-neutral-200 dark:border-neutral-800 p-6 sm:p-7">
                                    <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                                        {en ? 'Price' : 'Tarif'}
                                    </span>
                                    <span className="mt-2 block text-2xl font-black tracking-tight leading-tight text-neutral-900 dark:text-white tabular-nums">
                                        {formatPrice(service, en)}
                                    </span>
                                    <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                                        {isOnQuote(service)
                                            ? (en ? 'Priced on quote, depending on scope, after a free 20-minute call.' : 'Prix établi sur devis selon le périmètre, après un échange offert de 20 minutes.')
                                            : (en ? 'Final price set by quote, after a free 20-minute call.' : 'Prix final fixé sur devis, après un échange offert de 20 minutes.')}
                                    </p>

                                    <div className="mt-6 flex flex-col gap-2.5">
                                        <Magnetic className="w-full">
                                            <a
                                                href={WHATSAPP(message)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group relative flex w-full items-center justify-center gap-2 px-5 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-xs font-bold uppercase tracking-wider overflow-hidden"
                                            >
                                                <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                                <MessageCircle className="relative h-4 w-4" />
                                                <span className="relative">{en ? 'Discuss on WhatsApp' : 'En parler sur WhatsApp'}</span>
                                            </a>
                                        </Magnetic>
                                        <Link
                                            href="/contact"
                                            className="flex items-center justify-center gap-2 px-5 py-4 border border-neutral-300 dark:border-neutral-700 font-mono text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white transition-colors hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400"
                                        >
                                            {en ? 'Contact form' : 'Formulaire de contact'}
                                            <ArrowUpRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </Reveal>

                                {stack.length > 0 && (
                                    <Reveal delay={0.15} y={14}>
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-3">Stack</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {stack.map((tech) => (
                                                <span key={tech} translate="no" className="notranslate px-2.5 py-1 font-mono text-[11px] font-bold uppercase border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300">
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </Reveal>
                                )}

                                <Reveal delay={0.25} y={14}>
                                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-3">{en ? 'Terms' : 'Conditions'}</p>
                                    <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
                                        {CONDITIONS.map((c) => (
                                            <li key={c.fr.title} className="flex gap-2.5">
                                                <span className="mt-2 h-1 w-1 shrink-0 bg-cyan-500" />
                                                <span>{c[en ? 'en' : 'fr'].text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </Reveal>
                            </div>
                        </aside>

                        <div className="lg:col-span-8 lg:order-1">
                            <Reveal>
                                <Markdown>{service.description_markdown}</Markdown>
                            </Reveal>

                            {/* Méthode */}
                            <div className="mt-16">
                                <div className="mb-8 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                                    <span className="h-px w-12 bg-cyan-500" />
                                    {en ? 'How it goes' : 'Comment ça se passe'}
                                </div>
                                <ol className="border-t border-neutral-200 dark:border-neutral-800">
                                    {PROCESS.map((step, i) => (
                                        <Reveal as="li" key={step.fr.title} delay={i * 0.06} y={14} className="grid grid-cols-[2.5rem_1fr] gap-4 py-6 border-b border-neutral-200 dark:border-neutral-800 sm:grid-cols-[3rem_14rem_1fr] sm:items-baseline">
                                            <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">{String(i + 1).padStart(2, '0')}</span>
                                            <h3 className="font-black uppercase tracking-tight text-neutral-900 dark:text-white">{step[en ? 'en' : 'fr'].title}</h3>
                                            <p className="col-start-2 sm:col-start-3 text-sm text-neutral-600 dark:text-neutral-400">{step[en ? 'en' : 'fr'].text}</p>
                                        </Reveal>
                                    ))}
                                </ol>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Autres offres ── */}
                {otherServices.length > 0 && (
                    <section className="bp-section">
                        <div className="bp-container">
                            <div className="bp-section-head flex items-end justify-between gap-6">
                                <div className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                                    <span className="h-px w-12 bg-cyan-500" />
                                    {en ? 'Other services' : 'Autres offres'}
                                </div>
                                <Link href="/services" className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                                    {en ? 'All services' : 'Toutes les offres'}
                                    <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform duration-300" />
                                </Link>
                            </div>
                            <ul className="grid gap-px bg-neutral-200 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 md:grid-cols-3">
                                {otherServices.map((other, i) => (
                                    <Reveal as="li" key={other.id} delay={i * 0.08} className="bg-white dark:bg-[#0A0E17]">
                                        <Link href={`/services/${other.slug}`} className="group flex h-full flex-col justify-between gap-8 p-7 sm:p-8">
                                            <h3 className="text-lg font-black uppercase tracking-tight leading-tight text-neutral-900 dark:text-white transition-colors group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                                                {other.title}
                                            </h3>
                                            <div className="flex items-end justify-between gap-4">
                                                <span>
                                                    <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{en ? 'Price' : 'Tarif'}</span>
                                                    <span className="mt-1 block font-black text-neutral-900 dark:text-white tabular-nums">{formatPrice(other, en)}</span>
                                                </span>
                                                <ArrowUpRight className="h-5 w-5 text-neutral-400 transition-all duration-500 group-hover:rotate-45 group-hover:text-cyan-500" />
                                            </div>
                                        </Link>
                                    </Reveal>
                                ))}
                            </ul>
                        </div>
                    </section>
                )}
            </MotionConfig>
        </BlueprintLayout>
    );
}
