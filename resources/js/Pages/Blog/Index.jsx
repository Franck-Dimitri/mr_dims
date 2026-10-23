import React from 'react';
import { MotionConfig } from 'framer-motion';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { PageHeader } from '@/Components/Home/Motion';
import HoverList from '@/Components/Home/HoverList';

export default function Index({ blogs = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };

    const items = blogs.map(b => ({
        key: b.id,
        href: `/blog/${b.slug}`,
        title: b.title,
        meta: b.published_at
            ? new Date(b.published_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
            : '',
        image: b.image || null,
    }));

    return (
        <BlueprintLayout>
            <SEO
                title={lang === 'en' ? "Blog — Mr Dim's" : "Blog — Mr Dim's"}
                description={lang === 'en' ? "Engineering notes and lessons from production by Franck Dimitri (Mr Dim's)." : "Notes d'ingénierie et retours de production par Franck Dimitri (Mr Dim's)."}
                keywords="Blog, Laravel, React, Architecture, Franck Dimitri, Mr Dim's"
            />

            <MotionConfig reducedMotion="user">
                <PageHeader label={lang === 'en' ? 'Writing' : 'Écrits'} title="Blog" count={blogs.length} />

                <section className="pb-28">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8">
                        {items.length > 0 ? (
                            <HoverList items={items} compact />
                        ) : (
                            <p className="py-20 text-center font-mono text-xs text-neutral-500">[ {lang === 'en' ? 'COMING SOON' : 'BIENTÔT'} ]</p>
                        )}
                    </div>
                </section>
            </MotionConfig>
        </BlueprintLayout>
    );
}
