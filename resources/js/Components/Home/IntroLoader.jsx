import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '@/Components/Home/Motion';

const NAME = "MR DIM'S";
const WORDS = ['DESIGN', 'CODE', 'DEPLOY'];
const EXIT = [0.76, 0, 0.24, 1];

// Timeline (ms) — 10 s au total, la sortie des volets se termine vers 10 s
const T = {
    words: 1100,   // scène 2 : DESIGN → CODE → DEPLOY
    wordStep: 1600,
    name: 5900,    // scène 3 : photo + MR DIM'S
    leaving: 8900, // tout s'envole
    finish: 9150,  // les volets se lèvent, le site apparaît
};

// Écran d'intro motion design joué à chaque arrivée sur la landing
export default function IntroLoader({ onFinish }) {
    const [scene, setScene] = useState('boot');
    const [word, setWord] = useState(0);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        const timers = [
            setTimeout(() => setScene('words'), T.words),
            setTimeout(() => setWord(1), T.words + T.wordStep),
            setTimeout(() => setWord(2), T.words + T.wordStep * 2),
            setTimeout(() => setScene('name'), T.name),
            setTimeout(() => setScene('leaving'), T.leaving),
            setTimeout(onFinish, T.finish),
        ];
        return () => {
            timers.forEach(clearTimeout);
            document.body.style.overflow = '';
        };
    }, []);

    const leaving = scene === 'leaving';
    const panel = (delay) => ({
        exit: { y: '-100%', transition: { duration: 0.95, ease: EXIT, delay } },
    });

    // Portail sur <body> : le <main> du layout crée un contexte d'empilement sous le header
    return createPortal(
        <motion.div
            className="notranslate fixed inset-0 z-[10000] select-none cursor-default"
            translate="no"
            initial={false}
            exit="exit"
            variants={{ exit: { transition: { duration: 1.2 } } }}
            aria-hidden="true"
        >
            {/* Volet cyan qui suit le volet sombre */}
            <motion.div className="absolute inset-0 bg-cyan-500" variants={panel(0.12)} />

            <motion.div className="absolute inset-0 bg-[#070A10] overflow-hidden" variants={panel(0)}>
                <motion.div
                    className="absolute left-1/2 top-1/2 w-[70vmin] h-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/[0.08] blur-[120px] pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 2 }}
                />

                <div className="absolute inset-0 flex items-center justify-center px-6">
                    <AnimatePresence mode="wait">
                        {scene === 'boot' && <Boot key="boot" />}
                        {scene === 'words' && <Words key="words" index={word} />}
                        {(scene === 'name' || leaving) && <Name key="name" leaving={leaving} />}
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div>,
        document.body
    );
}

// Scène 1 : un carré cyan qui apparaît et pivote
function Boot() {
    return (
        <motion.span
            className="w-3 h-3 bg-cyan-500 shadow-[0_0_40px_rgba(6,182,212,0.8)]"
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: [0, 1.5, 1], rotate: [0, 90, 180] }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1, ease: EASE }}
        />
    );
}

// Scène 2 : les mots montent lettre par lettre depuis un masque, puis ressortent par le haut
const wordVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.05 } },
    exit: { transition: { staggerChildren: 0.025 } },
};
const letterVariants = {
    hidden: { y: '105%' },
    show: { y: '0%', transition: { duration: 0.85, ease: EASE } },
    exit: { y: '-105%', transition: { duration: 0.55, ease: EXIT } },
};

function Words({ index }) {
    const word = WORDS[index];
    const last = index === WORDS.length - 1;
    return (
        <motion.div className="flex flex-col items-center" exit={{ opacity: 0, transition: { duration: 0.4 } }}>
            <AnimatePresence mode="wait">
                <motion.h2
                    key={word}
                    variants={wordVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className={`flex font-black uppercase tracking-tighter leading-none text-[clamp(3.5rem,16vw,12rem)] ${
                        last ? 'text-cyan-500' : 'text-white'
                    }`}
                >
                    {word.split('').map((char, i) => (
                        <span key={i} className="inline-block overflow-hidden pb-[0.06em]">
                            <motion.span className="inline-block will-change-transform" variants={letterVariants}>
                                {char}
                            </motion.span>
                        </span>
                    ))}
                </motion.h2>
            </AnimatePresence>
            <motion.div
                key={`line-${word}`}
                className="mt-5 h-[2px] w-24 bg-cyan-500 origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
            />
        </motion.div>
    );
}

// Scène 3 : la photo se révèle, le nom s'écrit par-dessus
function Name({ leaving }) {
    return (
        <div className="relative flex flex-col items-center">
            <div className="relative flex items-center justify-center">
                <motion.div
                    className="relative w-[230px] sm:w-[300px] aspect-[4/5] overflow-hidden"
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                    animate={{ clipPath: leaving ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)' }}
                    transition={{ duration: leaving ? 0.6 : 1.3, ease: leaving ? EXIT : EASE }}
                >
                    <motion.img
                        src="/profile-2026.jpg"
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                        initial={{ scale: 1.35, filter: 'grayscale(1) brightness(0.7)' }}
                        animate={{ scale: 1.05, filter: 'grayscale(1) brightness(0.85)' }}
                        transition={{ duration: 4.3, ease: EASE }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070A10]/80 via-transparent to-transparent" />
                </motion.div>

                {/* Le nom passe par-dessus la photo */}
                <h1 className="absolute top-[82%] -translate-y-1/2 flex font-black uppercase tracking-tighter leading-none text-white text-[clamp(3.25rem,14vw,10rem)] whitespace-nowrap">
                    {NAME.split('').map((char, i) => (
                        <span key={i} className="inline-block overflow-hidden pb-[0.05em]">
                            <motion.span
                                className={`inline-block ${char === "'" ? 'text-cyan-500' : ''}`}
                                initial={{ y: '110%' }}
                                animate={leaving
                                    ? { y: '-110%', transition: { duration: 0.5, ease: EXIT, delay: i * 0.025 } }
                                    : { y: '0%', transition: { duration: 1, ease: EASE, delay: 1.1 + i * 0.07 } }}
                            >
                                {char === ' ' ? ' ' : char}
                            </motion.span>
                        </span>
                    ))}
                </h1>
            </div>

            <motion.p
                className="mt-8 font-mono text-[11px] sm:text-xs font-bold uppercase text-neutral-400"
                initial={{ opacity: 0, letterSpacing: '0.9em' }}
                animate={leaving ? { opacity: 0 } : { opacity: 1, letterSpacing: '0.4em' }}
                transition={{ duration: leaving ? 0.3 : 1.4, ease: EASE, delay: leaving ? 0 : 2 }}
            >
                Full Stack Engineer
            </motion.p>
        </div>
    );
}
