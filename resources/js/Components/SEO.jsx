import React from 'react';
import { Head, usePage } from '@inertiajs/react';

export const SITE_URL = 'https://mrdims.dev';
const SITE_NAME = "Mr Dim's";
const DEFAULT_IMAGE = `${SITE_URL}/og-mrdims-2026.jpg`; // 1200 × 630, aperçu des liens partagés
const DEFAULT_DESCRIPTION = "Mr Dim's (Kouongme Mbouom Franck Dimitri), ingénieur logiciel Full Stack basé à Yaoundé, Cameroun. Applications web Laravel et React, paiements Mobile Money et déploiement.";

// Identité unique, reprise telle quelle sur toutes les pages (Google et les IA relient ainsi toutes les mentions)
export const PERSON = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Kouongme Mbouom Franck Dimitri',
    givenName: 'Franck Dimitri',
    familyName: 'Kouongme Mbouom',
    // Toutes les façons dont on peut le chercher : chacune doit mener à cette même personne
    alternateName: [
        "Mr Dim's", 'Mr Dims', 'MrDims', "Mr Dim's Dev", 'mrdimsdev',
        'Franck Dimitri', 'Dimitri', 'Franck Dimitri Kouongme', 'Franck Dimitri Mbouom',
        'Kouongme Mbouom', 'Mbouom Franck Dimitri', 'Kouongme', 'Mbouom',
    ],
    url: SITE_URL,
    image: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/profile-2026.jpg`,
        width: 800,
        height: 840,
        caption: "Kouongme Mbouom Franck Dimitri (Mr Dim's)",
    },
    email: 'mailto:contact@mrdims.dev',
    jobTitle: 'Ingénieur Logiciel Full Stack',
    description: "Ingénieur logiciel Full Stack (Laravel, React) basé à Yaoundé, Cameroun, connu sous le nom de Mr Dim's.",
    address: { '@type': 'PostalAddress', addressLocality: 'Yaoundé', addressCountry: 'CM' },
    nationality: { '@type': 'Country', name: 'Cameroun' },
    knowsLanguage: ['fr', 'en'],
    knowsAbout: [
        'Développement web Full Stack', 'Laravel', 'PHP', 'React', 'TypeScript', 'Inertia.js', 'Tailwind CSS',
        'API REST', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Linux', 'CI/CD', 'Mobile Money', 'Architecture logicielle',
    ],
    sameAs: [
        'https://github.com/Franck-Dimitri',
        'https://www.linkedin.com/in/franck-dimitri-kouongme',
        'https://x.com/mrdimsdev',
        'https://www.instagram.com/mrdimsdev',
        'https://www.facebook.com/share/19szWdHnMt/',
    ],
};

const WEBSITE = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: ["Mr Dim's Dev", 'mrdims.dev'],
    inLanguage: 'fr-FR',
    publisher: { '@id': `${SITE_URL}/#person` },
};

const plain = (text = '', max = 160) => {
    // Retire seulement la syntaxe markdown (titres, gras, code, citations)
    const clean = String(text).replace(/[#*_`>]/g, ' ').replace(/\s+/g, ' ').trim();
    return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
};

/**
 * Balises SEO d'une page. Rendues côté serveur (SSR), donc lisibles sans JavaScript.
 * type : 'website' | 'profile' | 'article' | 'project'
 * breadcrumbs : [{ name, path }] (la page courante en dernier)
 */
export default function SEO({
    title,
    description,
    image,
    type = 'website',
    article = null,
    project = null,
    breadcrumbs = null,
    noIndex = false,
}) {
    const { url } = usePage();
    const path = url.split('?')[0].split('#')[0];
    const canonical = `${SITE_URL}${path === '/' ? '' : path}` || SITE_URL;
    const fullTitle = title
        ? (title.includes("Mr Dim's") ? title : `${title} — Mr Dim's`)
        : "Mr Dim's — Ingénieur Logiciel Full Stack à Yaoundé";
    const desc = plain(description || DEFAULT_DESCRIPTION);
    const ogImage = image ? (image.startsWith('http') ? image : `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`) : DEFAULT_IMAGE;

    const webPage = {
        '@type': type === 'profile' ? 'ProfilePage' : 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: fullTitle,
        description: desc,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(type === 'profile' || path === '/' ? { mainEntity: { '@id': `${SITE_URL}/#person` } } : {}),
    };

    const graph = [PERSON, WEBSITE, webPage];

    if (type === 'article' && article) {
        graph.push({
            '@type': 'BlogPosting',
            '@id': `${canonical}#article`,
            mainEntityOfPage: { '@id': `${canonical}#webpage` },
            headline: article.headline || title,
            description: desc,
            image: ogImage,
            datePublished: article.publishedTime,
            dateModified: article.modifiedTime || article.publishedTime,
            author: { '@id': `${SITE_URL}/#person` },
            publisher: { '@id': `${SITE_URL}/#person` },
            inLanguage: 'fr-FR',
            ...(article.wordCount ? { wordCount: article.wordCount } : {}),
        });
    }

    if (type === 'project' && project) {
        graph.push({
            '@type': 'CreativeWork',
            '@id': `${canonical}#project`,
            mainEntityOfPage: { '@id': `${canonical}#webpage` },
            name: project.name || title,
            description: desc,
            image: ogImage,
            url: project.liveUrl || canonical,
            creator: { '@id': `${SITE_URL}/#person` },
            ...(project.keywords?.length ? { keywords: project.keywords.join(', ') } : {}),
            ...(project.dateCreated ? { dateCreated: project.dateCreated } : {}),
            ...(project.codeRepository ? { isBasedOn: project.codeRepository } : {}),
        });
    }

    if (breadcrumbs?.length) {
        graph.push({
            '@type': 'BreadcrumbList',
            itemListElement: [{ name: 'Accueil', path: '/' }, ...breadcrumbs].map((b, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: b.name,
                item: `${SITE_URL}${b.path === '/' ? '' : b.path}` || SITE_URL,
            })),
        });
    }

    const ogType = type === 'article' ? 'article' : type === 'profile' ? 'profile' : 'website';

    return (
        <Head>
            <title>{fullTitle}</title>
            <meta head-key="description" name="description" content={desc} />
            <meta head-key="robots" name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
            <meta head-key="author" name="author" content="Kouongme Mbouom Franck Dimitri (Mr Dim's)" />
            <link head-key="canonical" rel="canonical" href={canonical} />

            <meta head-key="og:type" property="og:type" content={ogType} />
            <meta head-key="og:site_name" property="og:site_name" content={SITE_NAME} />
            <meta head-key="og:locale" property="og:locale" content="fr_FR" />
            <meta head-key="og:locale:alternate" property="og:locale:alternate" content="en_US" />
            <meta head-key="og:url" property="og:url" content={canonical} />
            <meta head-key="og:title" property="og:title" content={fullTitle} />
            <meta head-key="og:description" property="og:description" content={desc} />
            <meta head-key="og:image" property="og:image" content={ogImage} />
            <meta head-key="og:image:secure_url" property="og:image:secure_url" content={ogImage} />
            {ogImage === DEFAULT_IMAGE && <meta head-key="og:image:type" property="og:image:type" content="image/jpeg" />}
            {ogImage === DEFAULT_IMAGE && <meta head-key="og:image:width" property="og:image:width" content="1200" />}
            {ogImage === DEFAULT_IMAGE && <meta head-key="og:image:height" property="og:image:height" content="630" />}
            <meta head-key="og:image:alt" property="og:image:alt" content={ogImage === DEFAULT_IMAGE ? "Franck Dimitri Kouongme Mbouom (Mr Dim's), ingénieur logiciel Full Stack à Yaoundé" : fullTitle} />
            {type === 'article' && article?.publishedTime && (
                <meta head-key="article:published_time" property="article:published_time" content={article.publishedTime} />
            )}
            {type === 'article' && article?.modifiedTime && (
                <meta head-key="article:modified_time" property="article:modified_time" content={article.modifiedTime} />
            )}
            {type === 'article' && <meta head-key="article:author" property="article:author" content={SITE_URL} />}

            <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
            <meta head-key="twitter:site" name="twitter:site" content="@mrdimsdev" />
            <meta head-key="twitter:creator" name="twitter:creator" content="@mrdimsdev" />
            <meta head-key="twitter:title" name="twitter:title" content={fullTitle} />
            <meta head-key="twitter:description" name="twitter:description" content={desc} />
            <meta head-key="twitter:image" name="twitter:image" content={ogImage} />
            <meta head-key="twitter:image:alt" name="twitter:image:alt" content={ogImage === DEFAULT_IMAGE ? "Franck Dimitri Kouongme Mbouom (Mr Dim's)" : fullTitle} />

            <script head-key="jsonld" type="application/ld+json">
                {JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}
            </script>
        </Head>
    );
}
