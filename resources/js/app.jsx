import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from './Context/LanguageContext';
import { loadGoogleTranslate, patchDomForTranslate } from './lib/translate';

patchDomForTranslate();
loadGoogleTranslate();

const appName = import.meta.env.VITE_APP_NAME || 'MR DIM\'S Portfolio';

createInertiaApp({
    // Le titre complet est construit par le composant SEO
    title: (title) => title || appName,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <LanguageProvider>
                <App {...props} />
            </LanguageProvider>
        );
    },
    progress: {
        color: '#2563EB',
    },
});
