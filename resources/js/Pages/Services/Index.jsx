import React from 'react';
import { Link } from '@inertiajs/react';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, PageHeader, Reveal } from '@/Components/Home/Motion';
import { CONDITIONS, formatPrice, PROCESS, WHATSAPP } from './shared';

export default function Index({ services = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';

    return (
        <BlueprintLayout>
            <SEO
                title="Services de Mr Dim's — Sites, Mobile Money et apps de gestion à Yaoundé"
                description="Six offres de 150 000 FCFA pour un site vitrine à plus de 1 500 000 FCFA pour une app métier : intégration Orange Money et MTN MoMo, boutiques, maintenance et régie. Tarifs et conditions."
                breadcrumbs={[{ name: 'Services', path: '/services' }]}
            />

            <MotionConfig reducedMotion="user">
                <PageHeader label={en ? 'What I offer' : 'Offres'} title="Services" count={services.length}>
                    <motion.p
                        className="mt-8 max-w-2xl text-base sm:text-lg text-neutral-600 dark:text-neutral-400"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
                    >
                        {en
                            ? 'Six offers, from 150,000 FCFA for a showcase site to over 1,500,000 FCFA for a business app, plus ongoing maintenance.'
                            : 'Six offres, de 150 000 FCFA pour un site vitrine à plus de 1 500 000 FCFA pour une app métier, plus la maintenance au mois.'}
                    </motion.p>
                </PageHeader>

                {/* ── Offres ── */}
                <section className="pb-20 sm:pb-28">
                    <div className="bp-container">
                        <ul className="border-t border-neutral-200 dark:border-neutral-800">
                            {services.map((service, i) => (
                                <Reveal as="li" key={service.id} delay={i * 0.06} y={20}>
                                    <Link
                                        href={`/services/${service.slug}`}
                                        className="group relative grid gap-5 py-9 sm:py-11 border-b border-neutral-200 dark:border-neutral-800 lg:grid-cols-12 lg:gap-8 lg:items-start"
                                    >
                                        {/* trait cyan qui se déploie au survol */}
                                        <span aria-hidden="true" className="absolute left-0 top-0 h-px w-0 bg-cyan-500 transition-all duration-700 ease-out group-hover:w-full" />

                                        <div className="lg:col-span-4 flex gap-5">
                                            <span className="pt-1.5 font-mono text-xs font-bold text-neutral-400">{String(i + 1).padStart(2, '0')}</span>
                                            <div className="transition-transform duration-500 group-hover:translate-x-1.5">
                                                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-[1.05] text-neutral-900 dark:text-white">
                                                    {service.title}
                                                </h2>
                                                {service.audience && (
                                                    <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                                                        {en ? 'For' : 'Pour'} : {service.audience}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="lg:col-span-4 pl-9 lg:pl-0 lg:pr-4">
                                            <p className="text-neutral-600 dark:text-neutral-400">{service.excerpt}</p>
                                            {service.tech_stack?.length > 0 && (
                                                <div className="mt-4 flex flex-wrap gap-1.5">
                                                    {service.tech_stack.map((tech) => (
                                                        <span key={tech} className="px-2 py-1 border border-neutral-200 dark:border-neutral-800 font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                                            {tech}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="lg:col-span-4 pl-9 lg:pl-0 flex items-end justify-between gap-4 lg:flex-col lg:items-end lg:justify-start lg:text-right">
                                            <div>
                                                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                                                    {en ? 'Price' : 'Tarif'}
                                                </span>
                                                <span className="mt-1 block text-lg sm:text-xl font-black tracking-tight text-neutral-900 dark:text-white tabular-nums">
                                                    {formatPrice(service, en)}
                                                </span>
                                            </div>
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-neutral-300 dark:border-neutral-700 text-neutral-500 transition-all duration-500 group-hover:border-cyan-500 group-hover:bg-cyan-500 group-hover:text-white lg:mt-6">
                                                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                                            </span>
                                        </div>
                                    </Link>
                                </Reveal>
                            ))}
                        </ul>

                        {services.length === 0 && (
                            <p className="py-20 text-center font-mono text-xs text-neutral-500">[ {en ? 'NOTHING HERE YET' : 'RIEN POUR LE MOMENT'} ]</p>
                        )}
                    </div>
                </section>

                {/* ── Méthode ── */}
                <section className="bp-section border-t border-neutral-200/80 dark:border-neutral-800/80">
                    <div className="bp-container">
                        <div className="bp-section-head flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                            <span className="h-px w-12 bg-cyan-500" />
                            {en ? 'How I work' : 'Méthode'}
                        </div>
                        <ol className="grid gap-px bg-neutral-200 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 sm:grid-cols-2 lg:grid-cols-4">
                            {PROCESS.map((step, i) => (
                                <Reveal as="li" key={step.fr.title} delay={i * 0.08} className="bg-white dark:bg-[#0A0E17] p-7 sm:p-8">
                                    <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">{String(i + 1).padStart(2, '0')}</span>
                                    <h3 className="mt-6 text-lg font-black uppercase tracking-tight text-neutral-900 dark:text-white">
                                        {step[en ? 'en' : 'fr'].title}
                                    </h3>
                                    <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">{step[en ? 'en' : 'fr'].text}</p>
                                </Reveal>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* ── Conditions ── */}
                <section className="bp-section border-t border-neutral-200/80 dark:border-neutral-800/80">
                    <div className="bp-container grid gap-12 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <div className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                                <span className="h-px w-12 bg-cyan-500" />
                                {en ? 'Terms' : 'Conditions'}
                            </div>
                            <p className="mt-6 text-neutral-600 dark:text-neutral-400">
                                {en ? 'The same rules on every quote, written down from the start.' : 'Les mêmes règles sur chaque devis, écrites dès le départ.'}
                            </p>
                        </div>
                        <dl className="lg:col-span-8 border-t border-neutral-200 dark:border-neutral-800">
                            {CONDITIONS.map((c, i) => (
                                <Reveal key={c.fr.title} delay={i * 0.06} y={14} className="grid gap-2 py-6 border-b border-neutral-200 dark:border-neutral-800 sm:grid-cols-[16rem_1fr] sm:gap-8">
                                    <dt className="font-black uppercase tracking-tight text-neutral-900 dark:text-white">{c[en ? 'en' : 'fr'].title}</dt>
                                    <dd className="text-neutral-600 dark:text-neutral-400">{c[en ? 'en' : 'fr'].text}</dd>
                                </Reveal>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* ── Appel à l'action ── */}
                <section className="bp-section border-t border-neutral-200/80 dark:border-neutral-800/80">
                    <div className="bp-container flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                        <Reveal>
                            <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-[0.95] text-neutral-900 dark:text-white">
                                {en ? 'A custom project?' : 'Un projet sur-mesure ?'}
                            </h2>
                            <p className="mt-6 max-w-xl text-base sm:text-lg text-neutral-600 dark:text-neutral-400">
                                {en
                                    ? 'A free 20-minute call to frame your need, check feasibility and get an estimate, with no commitment.'
                                    : 'Un échange offert de 20 minutes pour cadrer votre besoin, vérifier la faisabilité et obtenir une estimation, sans engagement.'}
                            </p>
                        </Reveal>
                        <Reveal delay={0.15} className="flex flex-wrap gap-3 lg:shrink-0 lg:justify-end">
                            <a
                                href={WHATSAPP(en ? 'Hello Franck, I would like to discuss a project.' : 'Bonjour Franck, j’aimerais échanger sur un projet.')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-300 hover:bg-cyan-500 dark:hover:bg-cyan-500 dark:hover:text-white"
                            >
                                <MessageCircle className="h-4 w-4" />
                                WhatsApp
                            </a>
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 px-6 py-4 border border-neutral-300 dark:border-neutral-700 font-mono text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white transition-colors duration-300 hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400"
                            >
                                {en ? 'Contact form' : 'Formulaire de contact'}
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </Reveal>
                    </div>
                </section>
            </MotionConfig>
        </BlueprintLayout>
    );
}
