import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, Link2 } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, Magnetic, Reveal, SplitReveal } from '@/Components/Home/Motion';
import HoverList from '@/Components/Home/HoverList';
import Markdown, { slugify } from '@/Components/Home/Markdown';

function Cover({ src, alt }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.2, 1]);

    return (
        <motion.div
            ref={ref}
            className="relative aspect-[21/9] overflow-hidden bg-neutral-200 dark:bg-neutral-900"
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.5 }}
        >
            <motion.img src={src} alt={alt} style={{ scale }} className="absolute inset-0 w-full h-full object-cover" />
        </motion.div>
    );
}

export default function Show({ blog, recentBlogs = [] }) {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const locale = en ? 'en-US' : 'fr-FR';
    const [copied, setCopied] = useState(false);
    const [activeHeading, setActiveHeading] = useState(null);

    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

    const readingTime = useMemo(() => {
        const words = (blog.markdown_content || '').trim().split(/\s+/).filter(Boolean).length;
        return Math.max(1, Math.ceil(words / 190));
    }, [blog.markdown_content]);

    const toc = useMemo(() => (blog.markdown_content || '')
        .split('\n')
        .map(line => line.match(/^##\s+(.+)$/))
        .filter(Boolean)
        .map(m => {
            const text = m[1].replace(/[*_`]/g, '').trim();
            return { text, id: slugify(text) };
        }), [blog.markdown_content]);

    // Surligne la section en cours de lecture dans le sommaire
    useEffect(() => {
        if (!toc.length) return;
        const observer = new IntersectionObserver(
            entries => entries.forEach(e => e.isIntersecting && setActiveHeading(e.target.id)),
            { rootMargin: '-20% 0px -70% 0px' }
        );
        toc.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [toc]);

    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({ name: '', email: '', content: '' });

    const submitComment = (e) => {
        e.preventDefault();
        post(route('blog.comment.store', blog.slug), { preserveScroll: true, onSuccess: () => reset() });
    };

    const share = (platform) => {
        const url = window.location.href;
        const title = encodeURIComponent(blog.title);
        const targets = {
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
            x: `https://twitter.com/intent/tweet?text=${title}&url=${encodeURIComponent(url)}`,
            whatsapp: `https://api.whatsapp.com/send?text=${title}%20${encodeURIComponent(url)}`,
        };
        if (platform === 'copy') {
            navigator.clipboard?.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            return;
        }
        window.open(targets[platform], '_blank');
    };

    const input = 'w-full px-0 py-3 bg-transparent border-0 border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-cyan-500 focus:ring-0 transition-colors';

    const next = recentBlogs.map(b => ({
        key: b.id,
        href: `/blog/${b.slug}`,
        title: b.title,
        meta: b.published_at ? new Date(b.published_at).toLocaleDateString(locale, { day: '2-digit', month: 'short' }) : '',
        image: b.image || null,
    }));

    return (
        <BlueprintLayout>
            <SEO
                type="article"
                title={blog.title}
                description={blog.meta_description || blog.title}
                image={blog.image}
                article={{
                    headline: blog.title,
                    publishedTime: blog.published_at,
                    modifiedTime: blog.updated_at,
                    wordCount: (blog.markdown_content || '').split(/\s+/).filter(Boolean).length,
                }}
                breadcrumbs={[{ name: 'Blog', path: '/blog' }, { name: blog.title, path: `/blog/${blog.slug}` }]}
            />

            {/* Barre de progression de lecture */}
            <motion.div className="fixed top-0 left-0 right-0 h-[3px] bg-cyan-500 origin-left z-[55]" style={{ scaleX: progress }} />

            <MotionConfig reducedMotion="user">
                {/* En-tête */}
                <section className="pt-14 sm:pt-20 pb-12">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8">
                        <motion.div
                            className="flex items-center justify-between gap-4 font-mono text-xs font-bold uppercase tracking-widest"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, ease: EASE }}
                        >
                            <Link href="/blog" className="group inline-flex items-center gap-2 text-neutral-500 hover:text-cyan-500 transition-colors">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                Blog
                            </Link>
                            <span className="text-neutral-400">
                                {blog.published_at && new Date(blog.published_at).toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' })}
                                <span className="mx-2 text-cyan-500">·</span>
                                {readingTime} min
                            </span>
                        </motion.div>

                        <h1 className="mt-10 max-w-5xl font-black tracking-tight leading-[1.02] text-neutral-900 dark:text-white text-[clamp(2.25rem,5.5vw,4.75rem)]">
                            <SplitReveal text={blog.title} delay={0.1} stagger={0.012} />
                        </h1>

                        {blog.meta_description && (
                            <Reveal delay={0.4}>
                                <p className="mt-8 max-w-2xl text-lg sm:text-xl text-neutral-600 dark:text-neutral-400">{blog.meta_description}</p>
                            </Reveal>
                        )}

                        <Reveal delay={0.5}>
                            <div className="mt-10 flex items-center gap-3">
                                <img src="/profile.jpg" alt="" className="w-10 h-10 object-cover grayscale" />
                                <div>
                                    <p translate="no" className="notranslate text-sm font-bold text-neutral-900 dark:text-white">{blog.author || "Mr Dim's"}</p>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">Full Stack Engineer</p>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </section>

                {blog.image && (
                    <section className="max-w-6xl mx-auto px-5 sm:px-8">
                        <Cover src={blog.image} alt={blog.title} />
                    </section>
                )}

                {/* Article */}
                <section className="py-20">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12">
                        <aside className="hidden lg:block lg:col-span-3">
                            <div className="sticky top-28 space-y-10">
                                {toc.length > 0 && (
                                    <nav>
                                        <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{en ? 'Contents' : 'Sommaire'}</p>
                                        <ul className="space-y-1 border-l border-neutral-300 dark:border-neutral-800">
                                            {toc.map(h => (
                                                <li key={h.id} className="relative">
                                                    {activeHeading === h.id && (
                                                        <motion.span layoutId="toc-indicator" className="absolute -left-px top-0 bottom-0 w-[2px] bg-cyan-500" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />
                                                    )}
                                                    <a
                                                        href={`#${h.id}`}
                                                        className={`block pl-4 py-1.5 text-sm leading-snug transition-colors ${
                                                            activeHeading === h.id ? 'text-neutral-900 dark:text-white font-bold' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                                                        }`}
                                                    >
                                                        {h.text}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </nav>
                                )}
                                <div>
                                    <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">{en ? 'Share' : 'Partager'}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {[['linkedin', 'LinkedIn'], ['x', 'X'], ['whatsapp', 'WhatsApp']].map(([key, name]) => (
                                            <button key={key} onClick={() => share(key)} className="px-3 py-1.5 font-mono text-[11px] font-bold uppercase border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-cyan-500 hover:text-cyan-500 transition-colors">
                                                {name}
                                            </button>
                                        ))}
                                        <button onClick={() => share('copy')} className="p-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-cyan-500 hover:text-cyan-500 transition-colors" aria-label="Copier le lien">
                                            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Link2 className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        <article className="lg:col-span-8 lg:col-start-5 min-w-0">
                            <Reveal>
                                <Markdown>{blog.markdown_content}</Markdown>
                            </Reveal>
                        </article>
                    </div>
                </section>

                {/* Commentaires */}
                <section className="pb-24">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12">
                        <div className="lg:col-span-8 lg:col-start-5">
                            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-neutral-900 dark:text-white">
                                {en ? 'Comments' : 'Commentaires'} <span className="text-neutral-400">({blog.comments?.length || 0})</span>
                            </h2>

                            <div className="mt-8 border-t border-neutral-300 dark:border-neutral-800">
                                {(blog.comments || []).map((c, i) => (
                                    <Reveal key={c.id} delay={Math.min(i * 0.05, 0.3)} y={14}>
                                        <div className="py-6 border-b border-neutral-300 dark:border-neutral-800">
                                            <div className="flex items-baseline justify-between gap-4">
                                                <p className="font-bold text-neutral-900 dark:text-white">{c.name}</p>
                                                <p className="font-mono text-[10px] uppercase text-neutral-400">{new Date(c.created_at).toLocaleDateString(locale)}</p>
                                            </div>
                                            <p className="mt-2 text-neutral-600 dark:text-neutral-400">{c.content}</p>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>

                            <form onSubmit={submitComment} className="mt-10 flex flex-col gap-6">
                                <AnimatePresence>
                                    {recentlySuccessful && (
                                        <motion.p
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-500"
                                        >
                                            {en ? 'Comment published ✓' : 'Commentaire publié ✓'}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div>
                                        <input type="text" required value={data.name} onChange={e => setData('name', e.target.value)} placeholder={en ? 'Name' : 'Nom'} className={input} />
                                        {errors.name && <p className="mt-1 text-xs text-red-500 font-mono">{errors.name}</p>}
                                    </div>
                                    <div>
                                        <input type="email" required value={data.email} onChange={e => setData('email', e.target.value)} placeholder="Email" className={input} />
                                        {errors.email && <p className="mt-1 text-xs text-red-500 font-mono">{errors.email}</p>}
                                    </div>
                                </div>
                                <div>
                                    <textarea rows="3" required maxLength={1000} value={data.content} onChange={e => setData('content', e.target.value)} placeholder={en ? 'Your comment' : 'Votre commentaire'} className={`${input} resize-none`} />
                                    {errors.content && <p className="mt-1 text-xs text-red-500 font-mono">{errors.content}</p>}
                                </div>
                                <Magnetic strength={0.2} className="self-start">
                                    <button type="submit" disabled={processing} className="group relative inline-flex items-center gap-3 px-7 py-3.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden disabled:opacity-50">
                                        <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                        <span className="relative">{processing ? '...' : (en ? 'Publish' : 'Publier')}</span>
                                        <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                                    </button>
                                </Magnetic>
                            </form>
                        </div>
                    </div>
                </section>

                {/* À lire ensuite */}
                {next.length > 0 && (
                    <section className="dark relative bg-[#030405] py-24">
                        <div className="max-w-6xl mx-auto px-5 sm:px-8">
                            <h2 className="mb-10 text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white">
                                <SplitReveal text={en ? 'Read next' : 'À lire ensuite'} inView />
                            </h2>
                            <HoverList items={next} compact />
                        </div>
                    </section>
                )}
            </MotionConfig>
        </BlueprintLayout>
    );
}
