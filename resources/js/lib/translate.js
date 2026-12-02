// Traduction automatique via le widget Google Translate.
// FR et EN restent traduits à la main (LanguageContext) ; les autres langues passent par Google,
// qui traduit la page française. Le choix est stocké dans le cookie "googtrans" lu par le widget.

export const NATIVE_LANGS = [
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
];

export const AUTO_LANGS = [
    { code: 'es', label: 'Español' },
    { code: 'de', label: 'Deutsch' },
    { code: 'pt', label: 'Português' },
    { code: 'it', label: 'Italiano' },
    { code: 'ar', label: 'العربية' },
    { code: 'zh-CN', label: '中文' },
];

const SOURCE = 'fr';

export function getAutoLang() {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
    const code = match ? decodeURIComponent(match[1]) : null;
    return code && code !== SOURCE ? code : null;
}

function writeCookie(value, expires) {
    const host = window.location.hostname;
    const base = `googtrans=${value}; path=/; expires=${expires}`;
    document.cookie = base;
    document.cookie = `${base}; domain=${host}`;
    document.cookie = `${base}; domain=.${host.replace(/^www\./, '')}`;
}

// Active une langue automatique (recharge la page pour que Google traduise)
export function setAutoLang(code) {
    writeCookie(`/${SOURCE}/${code}`, 'Fri, 31 Dec 2099 23:59:59 GMT');
    window.location.reload();
}

// Revient au texte d'origine ; recharge seulement si une traduction était active
export function clearAutoLang() {
    if (!getAutoLang()) return;
    writeCookie('', 'Thu, 01 Jan 1970 00:00:00 GMT');
    window.location.reload();
}

// Charge le widget uniquement si une langue automatique est choisie
export function loadGoogleTranslate() {
    if (!getAutoLang() || document.getElementById('google-translate-script')) return;

    const holder = document.createElement('div');
    holder.id = 'google_translate_element';
    holder.style.display = 'none';
    document.body.appendChild(holder);

    window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement({ pageLanguage: SOURCE, autoDisplay: false }, 'google_translate_element');
    };

    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
}

// Google Translate remplace les nœuds texte par des <font>, ce qui fait planter React
// lors des mises à jour (removeChild / insertBefore). On rend ces appels tolérants.
export function patchDomForTranslate() {
    if (typeof Node !== 'function' || Node.prototype.__translatePatched) return;
    Node.prototype.__translatePatched = true;

    const removeChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function (child) {
        if (child.parentNode !== this) return child;
        return removeChild.call(this, child);
    };

    const insertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function (newNode, reference) {
        if (reference && reference.parentNode !== this) return newNode;
        return insertBefore.call(this, newNode, reference);
    };
}
