import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE } from '@/Components/Home/Motion';

// Liste en lignes : au survol (desktop) une image d'aperçu suit le curseur
export default function HoverList({ items, compact = false }) {
    const [hovered, setHovered] = useState(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 150, damping: 20, mass: 0.5 });
    const sy = useSpring(y, { stiffness: 150, damping: 20, mass: 0.5 });

    const onMove = (e) => {
        x.set(e.clientX);
        y.set(e.clientY);
    };

    const current = items.find(item => item.key === hovered);

    return (
        <div onMouseMove={onMove} onMouseLeave={() => setHovered(null)} className="relative border-t border-neutral-300 dark:border-neutral-800">
            <AnimatePresence initial={false}>
                {items.map((item, i) => (
                    <motion.div
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
                        transition={{ duration: 0.7, ease: EASE, delay: Math.min(i * 0.06, 0.4) }}
                    >
                        <Link
                            href={item.href}
                            onMouseEnter={() => setHovered(item.key)}
                            className="group relative flex flex-col md:flex-row md:items-center gap-3 md:gap-8 py-7 sm:py-9 border-b border-neutral-300 dark:border-neutral-800 overflow-hidden"
                        >
                            <span className="absolute inset-0 bg-neutral-900 dark:bg-white origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />

                            {item.image && (
                                <div className="relative md:hidden aspect-[16/9] overflow-hidden bg-neutral-200 dark:bg-neutral-900">
                                    <img src={item.image} alt="" className="w-full h-full object-cover object-top" loading="lazy" />
                                </div>
                            )}

                            <span className="relative hidden md:block w-14 shrink-0 font-mono text-xs font-bold text-neutral-400 group-hover:text-cyan-400 group-hover:translate-x-3 transition-all duration-500">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <h3 className={`relative flex-1 ${compact ? 'text-xl sm:text-2xl md:text-3xl font-bold tracking-tight leading-snug' : 'text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none'} text-neutral-900 dark:text-white group-hover:text-white dark:group-hover:text-neutral-900 group-hover:translate-x-3 transition-all duration-500`}>
                                {item.title}
                            </h3>
                            <div className="relative flex items-center justify-between md:justify-end gap-6 md:pr-3">
                                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-neutral-500 group-hover:text-neutral-300 dark:group-hover:text-neutral-600 transition-colors duration-500">
                                    {item.meta}
                                </span>
                                <ArrowUpRight className="w-6 h-6 sm:w-8 sm:h-8 text-neutral-400 group-hover:text-cyan-400 group-hover:rotate-45 transition-all duration-500" />
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Aperçu flottant */}
            <motion.div
                className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
                style={{ x: sx, y: sy }}
            >
                <AnimatePresence>
                    {current?.image && (
                        <motion.div
                            key={current.key}
                            className="-translate-x-1/2 -translate-y-1/2 w-[340px] aspect-[4/3] overflow-hidden shadow-2xl"
                            initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.6, rotate: 6 }}
                            transition={{ duration: 0.4, ease: EASE }}
                        >
                            <img src={current.image} alt="" className="w-full h-full object-cover object-top" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
