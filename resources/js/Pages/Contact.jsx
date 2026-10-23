import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight, Paperclip } from 'lucide-react';
import BlueprintLayout from '@/Layouts/BlueprintLayout';
import SEO from '@/Components/SEO';
import { useLanguage } from '@/Context/LanguageContext';
import { EASE, Magnetic, Reveal, SplitReveal } from '@/Components/Home/Motion';
import { getAutoLang } from '@/lib/translate';

const CHANNELS = [
    { label: 'WhatsApp', handle: '+237 676 383 986', href: 'https://wa.me/237676383986?text=Bonjour%20Franck' },
    { label: 'Email', handle: 'franckdimitri009@gmail.com', href: 'mailto:franckdimitri009@gmail.com' },
    { label: 'GitHub', handle: '@Franck-Dimitri', href: 'https://github.com/Franck-Dimitri' },
    { label: 'LinkedIn', handle: 'Franck Dimitri', href: 'https://linkedin.com/in/franck-dimitri-kouongme' },
];

export default function Contact() {
    const { lang } = useLanguage() || { lang: 'fr' };
    const en = lang === 'en';
    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
        name: '',
        email: '',
        message: '',
        platform_origin: 'web',
        attachment: null,
    });

    useEffect(() => {
        const prefill = new URLSearchParams(window.location.search).get('prefill');
        if (prefill) setData('message', prefill);
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post('/contact', { preserveScroll: true, forceFormData: true, onSuccess: () => reset() });
    };

    const input = 'peer w-full px-0 pt-6 pb-3 bg-transparent border-0 border-b border-neutral-300 dark:border-neutral-700 text-lg text-neutral-900 dark:text-white placeholder-transparent focus:border-cyan-500 focus:ring-0 transition-colors';
    const label = 'absolute left-0 top-1 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400 peer-focus:text-cyan-500 transition-colors';

    return (
        <BlueprintLayout>
            <SEO
                title="Contacter Mr Dim's — Développeur Full Stack au Cameroun"
                description="Un projet web ? Contactez Mr Dim's (Franck Dimitri), ingénieur logiciel Full Stack à Yaoundé, par WhatsApp, email ou formulaire. Réponse sous 24h."
                breadcrumbs={[{ name: 'Contact', path: '/contact' }]}
            />

            <MotionConfig reducedMotion="user">
                <section className="relative pt-20 sm:pt-28 pb-28">
                    <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-16">
                        <div className="lg:col-span-6">
                            <motion.div
                                className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-6"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: EASE }}
                            >
                                <span className="relative flex w-2 h-2">
                                    <span className="absolute inline-flex w-full h-full bg-emerald-500 opacity-75 animate-ping" />
                                    <span className="relative inline-flex w-2 h-2 bg-emerald-500" />
                                </span>
                                {en ? 'Reply within 24h' : 'Réponse sous 24h'}
                            </motion.div>

                            <h1 className="font-black uppercase tracking-tighter leading-[0.88] text-neutral-900 dark:text-white text-[clamp(3.25rem,9vw,6.5rem)]">
                                {getAutoLang() ? (
                                    // Une seule phrase pour que Google Translate la traduise correctement
                                    <SplitReveal text="Parlons-en." />
                                ) : (
                                <>
                                <SplitReveal text={en ? "Let's" : 'Parlons-'} className="block" delay={0.1} />
                                <span className="flex items-baseline">
                                    <SplitReveal text={en ? 'talk' : 'en'} delay={0.35} />
                                    <motion.span
                                        className="text-cyan-500"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: 0.8, type: 'spring', stiffness: 300, damping: 12 }}
                                    >
                                        .
                                    </motion.span>
                                </span>
                                </>
                                )}
                            </h1>

                            <div className="mt-14 border-t border-neutral-300 dark:border-neutral-800">
                                {CHANNELS.map((c, i) => (
                                    <Reveal key={c.label} delay={0.5 + i * 0.08} y={20}>
                                        <a
                                            href={c.href}
                                            target={c.href.startsWith('http') ? '_blank' : undefined}
                                            rel="noreferrer"
                                            className="group relative flex items-center justify-between gap-4 py-5 border-b border-neutral-300 dark:border-neutral-800 overflow-hidden"
                                        >
                                            <span className="absolute inset-0 bg-neutral-900 dark:bg-white origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                            <span className="relative font-mono text-[11px] font-bold uppercase tracking-widest text-neutral-400 w-24 shrink-0 group-hover:translate-x-3 transition-transform duration-500">
                                                {c.label}
                                            </span>
                                            <span translate="no" className="notranslate relative flex-1 truncate text-base sm:text-lg font-bold text-neutral-900 dark:text-white group-hover:text-white dark:group-hover:text-neutral-900 transition-colors duration-500">
                                                {c.handle}
                                            </span>
                                            <ArrowUpRight className="relative w-5 h-5 shrink-0 text-neutral-400 group-hover:text-cyan-400 group-hover:rotate-45 group-hover:-translate-x-3 transition-all duration-500" />
                                        </a>
                                    </Reveal>
                                ))}
                            </div>
                        </div>

                        <Reveal delay={0.4} className="lg:col-span-6">
                            <form onSubmit={submit} className="relative p-7 sm:p-10 bg-white dark:bg-[#0A0D13] border border-neutral-200 dark:border-neutral-800 flex flex-col gap-8">
                                <AnimatePresence>
                                    {recentlySuccessful && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider"
                                        >
                                            {en ? 'Message sent ✓' : 'Message envoyé ✓'}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="relative">
                                    <input id="name" type="text" required value={data.name} onChange={e => setData('name', e.target.value)} placeholder=" " className={input} />
                                    <label htmlFor="name" className={label}>{en ? 'Name' : 'Nom'}</label>
                                    {errors.name && <p className="mt-1 text-xs text-red-500 font-mono">{errors.name}</p>}
                                </div>
                                <div className="relative">
                                    <input id="email" type="email" required value={data.email} onChange={e => setData('email', e.target.value)} placeholder=" " className={input} />
                                    <label htmlFor="email" className={label}>Email</label>
                                    {errors.email && <p className="mt-1 text-xs text-red-500 font-mono">{errors.email}</p>}
                                </div>
                                <div className="relative">
                                    <textarea id="message" rows="4" required value={data.message} onChange={e => setData('message', e.target.value)} placeholder=" " className={`${input} resize-none`} />
                                    <label htmlFor="message" className={label}>{en ? 'Your project' : 'Votre projet'}</label>
                                    {errors.message && <p className="mt-1 text-xs text-red-500 font-mono">{errors.message}</p>}
                                </div>

                                <label className="group inline-flex items-center gap-2 self-start cursor-pointer font-mono text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-cyan-500 transition-colors">
                                    <Paperclip className="w-4 h-4 group-hover:-rotate-12 transition-transform" />
                                    <span className="truncate max-w-[240px]">
                                        {data.attachment ? data.attachment.name : (en ? 'Attach a file (optional)' : 'Joindre un fichier (optionnel)')}
                                    </span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                        onChange={e => setData('attachment', e.target.files[0])}
                                    />
                                </label>
                                {errors.attachment && <p className="-mt-6 text-xs text-red-500 font-mono">{errors.attachment}</p>}

                                <Magnetic strength={0.2} className="self-start">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="group relative inline-flex items-center gap-3 px-8 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs uppercase tracking-wider overflow-hidden disabled:opacity-50"
                                    >
                                        <span className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                                        <span className="relative">{processing ? '...' : (en ? 'Send' : 'Envoyer')}</span>
                                        <ArrowUpRight className="relative w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                                    </button>
                                </Magnetic>
                            </form>
                        </Reveal>
                    </div>
                </section>
            </MotionConfig>
        </BlueprintLayout>
    );
}
