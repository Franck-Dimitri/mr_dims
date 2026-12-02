import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Check, Copy } from 'lucide-react';

export const slugify = (text) => text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

const textOf = (children) => React.Children.toArray(children)
    .map(c => (typeof c === 'string' ? c : textOf(c?.props?.children)))
    .join('');

function CodeBlock({ children }) {
    const [copied, setCopied] = useState(false);
    const code = textOf(children).replace(/\n$/, '');

    const copy = () => {
        navigator.clipboard?.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div translate="no" className="notranslate group relative my-8 not-prose">
            <button
                onClick={copy}
                className="absolute top-3 right-3 p-2 text-neutral-400 hover:text-cyan-400 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Copier"
            >
                {copied ? <Check className="w-4 h-4 text-cyan-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <pre className="overflow-x-auto p-6 bg-[#05070A] border border-neutral-800 text-sm leading-relaxed text-neutral-200 font-mono">
                {children}
            </pre>
        </div>
    );
}

const Heading2 = ({ children }) => (
    <h2 id={slugify(textOf(children))} className="scroll-mt-28 mt-16 mb-5 text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-white">
        {children}
    </h2>
);

const components = {
    // La page porte déjà le <h1> (titre) : un « # » dans le contenu devient un <h2>
    h1: Heading2,
    h2: Heading2,
    h3: ({ children }) => (
        <h3 id={slugify(textOf(children))} className="scroll-mt-28 mt-10 mb-3 text-xl font-bold text-neutral-900 dark:text-white">
            {children}
        </h3>
    ),
    p: ({ children }) => <p className="my-5 leading-[1.85]">{children}</p>,
    a: ({ href, children }) => (
        <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="text-cyan-600 dark:text-cyan-400 underline decoration-cyan-500/40 underline-offset-4 hover:decoration-cyan-500 transition-colors">
            {children}
        </a>
    ),
    blockquote: ({ children }) => (
        <blockquote className="my-10 pl-6 border-l-2 border-cyan-500 text-xl font-bold leading-snug text-neutral-900 dark:text-white [&_p]:my-2">
            {children}
        </blockquote>
    ),
    ul: ({ children }) => <ul className="my-6 space-y-2 list-none pl-0">{children}</ul>,
    ol: ({ children }) => <ol className="my-6 space-y-2 list-decimal pl-5 marker:text-cyan-500 marker:font-mono">{children}</ol>,
    li: ({ children, ...props }) => (
        <li className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:w-1.5 before:h-1.5 before:bg-cyan-500 [ol_&]:pl-1 [ol_&]:before:hidden" {...props}>
            {children}
        </li>
    ),
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
    code: ({ className, children }) => (
        className
            ? <code className={className}>{children}</code>
            : <code translate="no" className="notranslate px-1.5 py-0.5 bg-neutral-200/70 dark:bg-white/10 text-[0.9em] font-mono text-neutral-900 dark:text-cyan-300">{children}</code>
    ),
    img: ({ src, alt }) => <img src={src} alt={alt || ''} loading="lazy" className="my-10 w-full border border-neutral-200 dark:border-neutral-800" />,
    hr: () => <hr className="my-14 border-neutral-300 dark:border-neutral-800" />,
    table: ({ children }) => (
        <div className="my-8 overflow-x-auto">
            <table className="w-full text-sm border-collapse [&_th]:text-left [&_th]:font-mono [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-neutral-500 [&_th]:py-3 [&_th]:border-b [&_th]:border-neutral-300 dark:[&_th]:border-neutral-700 [&_td]:py-3 [&_td]:border-b [&_td]:border-neutral-200 dark:[&_td]:border-neutral-800">
                {children}
            </table>
        </div>
    ),
};

// Rendu markdown commun aux pages article et projet
export default function Markdown({ children }) {
    return (
        <div className="text-[17px] text-neutral-700 dark:text-neutral-300">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
                {children || ''}
            </ReactMarkdown>
        </div>
    );
}
