<!DOCTYPE html>
<html lang="fr">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#07090D">

        {{-- Vérification Bing Webmaster Tools (ne pas retirer) --}}
        <meta name="msvalidate.01" content="470C9FCC3D5965D514D2DA646F86BB51" />

        {{-- Titre, description, Open Graph et JSON-LD propres à chaque page (rendus côté serveur par SSR) --}}
        @inertiaHead

        {{-- Secours si le serveur SSR est indisponible : la page reste décrite pour les robots --}}
        @if (empty($__inertiaSsrResponse))
            <title>Mr Dim's — Franck Dimitri Kouongme Mbouom, Ingénieur Logiciel Full Stack à Yaoundé</title>
            <meta name="description" content="Mr Dim's (Kouongme Mbouom Franck Dimitri), ingénieur logiciel Full Stack à Yaoundé, Cameroun : applications web Laravel et React, APIs et paiements Mobile Money.">
            <link rel="canonical" href="{{ url()->current() }}">
            <meta property="og:type" content="website">
            <meta property="og:site_name" content="Mr Dim's">
            <meta property="og:url" content="{{ url()->current() }}">
            <meta property="og:title" content="Mr Dim's — Franck Dimitri Kouongme Mbouom, Ingénieur Logiciel Full Stack">
            <meta property="og:image" content="https://mrdims.dev/og-mrdims-2026.jpg">
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
            <meta name="twitter:card" content="summary_large_image">
        @endif

        {{-- Profils officiels : relient ce site aux comptes de Kouongme Mbouom Franck Dimitri (Mr Dim's) --}}
        <link rel="me" href="https://github.com/Franck-Dimitri">
        <link rel="me" href="https://www.linkedin.com/in/franck-dimitri-kouongme">
        <link rel="me" href="https://x.com/mrdimsdev">
        <link rel="me" href="https://www.instagram.com/mrdimsdev">
        <link rel="me" href="https://www.facebook.com/share/19szWdHnMt/">

        {{-- Contexte lisible par les IA (spécification llmstxt.org) --}}
        <link rel="alternate" type="text/markdown" href="{{ url('/llms.txt') }}" title="llms.txt">

        <link rel="icon" type="image/x-icon" href="/icone.ico">
        <link rel="apple-touch-icon" href="/icone.ico">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">

        <script>
            if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        </script>

        {{-- Intro animée : décidée avant l'affichage pour éviter un flash du contenu.
             Pas pour les robots, pas plus d'une fois toutes les 30 minutes. --}}
        <script>
            (function () {
                if (location.pathname !== '/') return;
                if (/bot|crawl|spider|slurp|preview|lighthouse|headless|gpt|claude|perplexity|facebookexternalhit|whatsapp|telegram/i.test(navigator.userAgent)) return;
                try {
                    var last = Number(localStorage.getItem('mrdims_intro_at'));
                    if (last && Date.now() - last < 30 * 60 * 1000) return;
                    localStorage.setItem('mrdims_intro_at', String(Date.now()));
                } catch (e) {}
                document.documentElement.classList.add('intro-pending');
                // Sécurité : jamais de page masquée si le JavaScript échoue
                setTimeout(function () { document.documentElement.classList.remove('intro-pending'); }, 14000);
            })();
        </script>
        <style>html.intro-pending #app { visibility: hidden; }</style>

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
