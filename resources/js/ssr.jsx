import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';
import { route } from '../../vendor/tightenco/ziggy';
import { LanguageProvider } from './Context/LanguageContext';

const appName = import.meta.env.VITE_APP_NAME || "MR DIM'S Portfolio";

// Rendu côté serveur : chaque page arrive avec son contenu et ses balises SEO dans le HTML
createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => title || appName,
        resolve: (name) =>
            resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx')),
        setup: ({ App, props }) => {
            // Ziggy : route() disponible pendant le rendu serveur
            global.route = (name, params, absolute) =>
                route(name, params, absolute, {
                    ...page.props.ziggy,
                    location: new URL(page.props.ziggy.location),
                });

            return (
                <LanguageProvider>
                    <App {...props} />
                </LanguageProvider>
            );
        },
    })
);
