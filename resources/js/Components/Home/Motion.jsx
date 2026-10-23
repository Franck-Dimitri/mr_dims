import React, { useRef } from 'react';
import { getAutoLang } from '@/lib/translate';
import {
    motion,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

// Lettres qui montent depuis un masque, une par une (déclenchées ensemble)
export function SplitReveal({ text, className = '', delay = 0, stagger = 0.035, inView = false }) {
    // Google Translate ne peut pas traduire un mot découpé en lettres : on garde le texte entier
    if (getAutoLang()) {
        return (
            <motion.span
                className={`inline-block ${className}`}
                initial={{ opacity: 0, y: 20 }}
                {...(inView ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true } } : { animate: { opacity: 1, y: 0 } })}
                transition={{ duration: 0.8, ease: EASE, delay }}
            >
                {text}
            </motion.span>
        );
    }
    const trigger = inView
        ? { whileInView: 'show', viewport: { once: true, margin: '-60px' } }
        : { animate: 'show' };
    const container = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } };
    const letter = {
        hidden: { y: '110%', rotate: 8 },
        show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE } },
    };
    const words = text.split(' ');

    if (getAutoLang()) {
        return <p ref={ref} className={className}>{text}</p>;
    }

    return (
        <motion.span className={`inline-block ${className}`} aria-label={text} initial="hidden" variants={container} {...trigger}>
            {words.map((word, w) => (
                <span key={w} className="inline-block whitespace-nowrap" aria-hidden="true">
                    {word.split('').map((char, i) => (
                        <span key={i} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
                            <motion.span className="inline-block will-change-transform" variants={letter}>
                                {char}
                            </motion.span>
                        </span>
                    ))}
                    {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
                </span>
            ))}
        </motion.span>
    );
}

// Apparition douce (flou + translation) quand l'élément entre dans l'écran
export function Reveal({ children, className = '', delay = 0, y = 40, as = 'div' }) {
    const Tag = motion[as];
    return (
        <Tag
            className={className}
            initial={{ opacity: 0, y, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, ease: EASE, delay }}
        >
            {children}
        </Tag>
    );
}

// Élément attiré par le curseur
export function Magnetic({ children, strength = 0.35, className = '' }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 200, damping: 15, mass: 0.4 });
    const sy = useSpring(y, { stiffness: 200, damping: 15, mass: 0.4 });

    const onMove = (e) => {
        if (reduce || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const onLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            style={{ x: sx, y: sy }}
            className={`inline-block ${className}`}
        >
            {children}
        </motion.div>
    );
}

// Texte dont chaque mot s'allume au fil du scroll
export function ScrollWords({ text, className = '', highlight = [] }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });
    const words = text.split(' ');

    return (
        <p ref={ref} className={`flex flex-wrap ${className}`}>
            {words.map((word, i) => {
                const start = i / words.length;
                const end = start + 1 / words.length;
                return (
                    <Word
                        key={i}
                        progress={scrollYProgress}
                        range={[start, end]}
                        reduce={reduce}
                        accent={highlight.includes(word.replace(/[.,]/g, ''))}
                    >
                        {word}
                    </Word>
                );
            })}
        </p>
    );
}

function Word({ children, progress, range, reduce, accent }) {
    const opacity = useTransform(progress, range, [0.12, 1]);
    const y = useTransform(progress, range, [12, 0]);
    return (
        <motion.span
            style={reduce ? undefined : { opacity, y }}
            className={`mr-[0.25em] inline-block ${accent ? 'text-cyan-500' : ''}`}
        >
            {children}
        </motion.span>
    );
}

// Carte dont le halo suit la souris
export function SpotlightCard({ children, className = '' }) {
    const mx = useMotionValue(-200);
    const my = useMotionValue(-200);
    const bg = useTransform(
        [mx, my],
        ([x, y]) => `radial-gradient(320px circle at ${x}px ${y}px, rgba(6,182,212,0.16), transparent 70%)`
    );

    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
    };

    return (
        <div
            onMouseMove={onMove}
            onMouseLeave={() => { mx.set(-200); my.set(-200); }}
            className={`group relative overflow-hidden ${className}`}
        >
            <motion.div className="pointer-events-none absolute inset-0 z-0" style={{ background: bg }} />
            <div className="relative z-10 h-full">{children}</div>
        </div>
    );
}

export { EASE };

// En-tête de page : petit label + grand titre animé + compteur optionnel
export function PageHeader({ label, title, count, children }) {
    return (
        <section className="relative pt-20 sm:pt-28 pb-14 sm:pb-20">
            <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <motion.div
                    className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-6"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <motion.span
                        className="h-px w-12 bg-cyan-500 origin-left"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
                    />
                    {label}
                </motion.div>
                <div className="flex items-end justify-between gap-6">
                    <h1 className="font-black uppercase tracking-tighter leading-[0.9] text-neutral-900 dark:text-white text-[clamp(3.25rem,11vw,8.5rem)]">
                        <SplitReveal text={title} delay={0.1} stagger={0.05} />
                    </h1>
                    {count !== undefined && (
                        <motion.span
                            className="mb-3 font-mono text-sm sm:text-base font-bold text-neutral-400"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            ({String(count).padStart(2, '0')})
                        </motion.span>
                    )}
                </div>
                {children}
            </div>
        </section>
    );
}
