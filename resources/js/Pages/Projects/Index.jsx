import React, { useMemo, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, PageHeader } from '@/Components/Home/Motion';
import HoverList from '@/Components/Home/HoverList';

const yearOf = (date) => (date ? new Date(date).getFullYear() : '');

export default function Index({ projects = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const [active, setActive] = useState('ALL');

    // Filtres construits à partir des catégories réellement présentes
    const categories = useMemo(
        () => ['ALL', ...new Set(projects.map(p => p.category).filter(Boolean))],
        [projects]
    );

    const items = projects
        .filter(p => active === 'ALL' || p.category === active)
        .map(p => ({
            key: p.id,
            href: `/projects/${p.slug}`,
            title: p.title,
            meta: [p.category?.replace('_', ' '), yearOf(p.created_at)].filter(Boolean).join(' · '),
            image: p.cover_image || (p.images && p.images[0]) || null,
        }));

    return (
        <BlueprintLayout>
            <SEO
                title={lang === 'en' ? "Projects — Mr Dim's" : "Projets — Mr Dim's"}
                description={lang === 'en' ? "Web applications, Laravel systems and React interfaces built by Franck Dimitri (Mr Dim's)." : "Applications web, systèmes Laravel et interfaces React conçus par Franck Dimitri (Mr Dim's)."}
                keywords="Projets, Réalisations, Laravel, React, Franck Dimitri, Mr Dim's"
            />

            <MotionConfig reducedMotion="user">
                <PageHeader label={lang === 'en' ? 'Selected work' : 'Réalisations'} title={lang === 'en' ? 'Projects' : 'Projets'} count={projects.length}>
                    {categories.length > 2 && (
                        <motion.div
                            className="mt-10 flex flex-wrap gap-2"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}
                        >
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActive(cat)}
                                    className={`relative px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-300 ${
                                        active === cat ? 'text-white dark:text-neutral-900' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                                    }`}
                                >
                                    {active === cat && (
                                        <motion.span
                                            layoutId="project-filter"
                                            className="absolute inset-0 bg-neutral-900 dark:bg-white"
                                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                        />
                                    )}
                                    <span className="relative">
                                        {cat === 'ALL' ? (lang === 'en' ? 'All' : 'Tous') : cat.replace('_', ' ')}
                                    </span>
                                </button>
                            ))}
                        </motion.div>
                    )}
                </PageHeader>

                <section className="pb-28">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8">
                        {items.length > 0 ? (
                            <HoverList items={items} />
                        ) : (
                            <p className="py-20 text-center font-mono text-xs text-neutral-500">[ {lang === 'en' ? 'NOTHING HERE YET' : 'RIEN POUR LE MOMENT'} ]</p>
                        )}
                    </div>
                </section>
            </MotionConfig>
        </BlueprintLayout>
    );
}
