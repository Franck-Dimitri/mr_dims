import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '@/Context/LanguageContext';
import { AUTO_LANGS, NATIVE_LANGS, clearAutoLang, getAutoLang, setAutoLang } from '@/lib/translate';

const EASE = [0.22, 1, 0.36, 1];

// Sélecteur de langue discret : FR/EN natifs, autres langues via Google Translate
// versLeHaut : la liste s'ouvre au-dessus (menu de la barre rangée en bas de l'écran)
export default function LanguageSwitcher({ versLeHaut = false }) {
    const { lang, changeLanguage } = useLanguage() || { lang: 'fr', changeLanguage: () => {} };
    const [open, setOpen] = useState(false);
    const [autoLang, setAuto] = useState(null);
    const ref = useRef(null);

    useEffect(() => setAuto(getAutoLang()), []);

    useEffect(() => {
        if (!open) return;
        const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const current = autoLang || lang;
    const currentLabel = autoLang ? autoLang.split('-')[0] : lang;

    const pickNative = (code) => {
        setOpen(false);
        changeLanguage(code);
        clearAutoLang();
    };

    const pickAuto = (code) => {
        setOpen(false);
        if (code === autoLang) return;
        // Google traduit depuis la version française du site
        changeLanguage('fr');
        setAutoLang(code);
    };

    const item = (l, onPick, i) => (
        <motion.li
            key={l.code}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.03 * i, duration: 0.25, ease: EASE }}
        >
            <button
                onClick={() => onPick(l.code)}
                className={`group w-full flex items-center justify-between gap-3 px-3 py-2 rounded-none text-sm transition-colors ${
                    current === l.code
                        ? 'text-neutral-900 dark:text-white bg-neutral-900/[0.05] dark:bg-white/[0.07]'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-900/[0.04] dark:hover:bg-white/[0.05]'
                }`}
            >
                <span className="flex items-center gap-3">
                    <span className="w-8 font-mono text-[10px] font-bold uppercase text-neutral-400 group-hover:text-cyan-500 transition-colors text-left">
                        {l.code.split('-')[0]}
                    </span>
                    <span className="font-semibold">{l.label}</span>
                </span>
                {current === l.code && <Check className="w-4 h-4 text-cyan-500" />}
            </button>
        </motion.li>
    );

    return (
        <div ref={ref} className="relative notranslate" translate="no">
            <button
                onClick={() => setOpen(o => !o)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label="Langue"
                className={`h-9 flex items-center gap-1 px-2.5 rounded-none text-[11px] font-bold uppercase transition-colors ${
                    open
                        ? 'text-neutral-900 dark:text-white bg-neutral-900/[0.06] dark:bg-white/10'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-900/[0.06] dark:hover:bg-white/10'
                }`}
            >
                <Globe className="w-3.5 h-3.5" />
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                        key={currentLabel}
                        initial={{ y: 6, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -6, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {currentLabel}
                    </motion.span>
                </AnimatePresence>
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }}>
                    <ChevronDown className="w-3 h-3" />
                </motion.span>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        role="listbox"
                        className={`absolute w-60 p-2 ${versLeHaut ? 'left-0 bottom-full mb-3 origin-bottom-left' : 'right-0 top-full mt-3 origin-top-right'} rounded-none border border-neutral-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0A0D13]/95 backdrop-blur-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.35)]`}
                        initial={{ opacity: 0, scale: 0.92, y: -8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -6, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.3, ease: EASE }}
                    >
                        <ul>{NATIVE_LANGS.map((l, i) => item(l, pickNative, i))}</ul>
                        <div className="flex items-center gap-2 px-3 pt-3 pb-1.5">
                            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-neutral-400">Auto · Google</span>
                            <span className="flex-1 h-px bg-neutral-200 dark:bg-white/10" />
                        </div>
                        <ul>{AUTO_LANGS.map((l, i) => item(l, pickAuto, i + NATIVE_LANGS.length))}</ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
