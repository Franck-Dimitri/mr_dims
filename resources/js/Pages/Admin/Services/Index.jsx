import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputError from '@/Components/InputError';
import { formatPrice } from '@/Pages/Services/shared';

const EMPTY = {
    title: '',
    audience: '',
    excerpt: '',
    description_markdown: '',
    tech_stack: '',
    base_price: '',
    price_max: '',
    price_unit: '',
    position: '',
    is_active: true,
};

const field = 'w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B0F19] px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blueprint-bluePrimary focus:ring-blueprint-bluePrimary';
const label = 'block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1.5';

/** Données envoyées au serveur : la stack saisie « Laravel, React » devient une liste, les champs vides deviennent null. */
const payload = (data) => ({
    ...data,
    tech_stack: String(data.tech_stack).split(',').map((t) => t.trim()).filter(Boolean),
    price_max: data.price_max === '' ? null : data.price_max,
    price_unit: data.price_unit || null,
    position: data.position === '' ? null : data.position,
});

export default function Index({ services }) {
    const list = services || [];
    const [editing, setEditing] = useState(null); // null = fermé, 'new' = création, sinon l'offre modifiée
    const { data, setData, transform, post, patch, processing, errors, reset, clearErrors } = useForm(EMPTY);

    transform(payload);

    const open = (srv) => {
        clearErrors();
        setData(srv === 'new'
            ? { ...EMPTY, position: list.length + 1 }
            : {
                title: srv.title,
                audience: srv.audience ?? '',
                excerpt: srv.excerpt,
                description_markdown: srv.description_markdown ?? '',
                tech_stack: (srv.tech_stack ?? []).join(', '),
                base_price: Number(srv.base_price) || '',
                price_max: Number(srv.price_max) || '',
                price_unit: srv.price_unit ?? '',
                position: srv.position ?? '',
                is_active: srv.is_active,
            });
        setEditing(srv);
    };

    const close = () => {
        setEditing(null);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: close };

        editing === 'new'
            ? post(route('admin.services.store'), options)
            : patch(route('admin.services.update', editing.id), options);
    };

    const toggleStatus = (srv) => {
        router.patch(route('admin.services.update', srv.id), payload({
            ...srv,
            tech_stack: (srv.tech_stack ?? []).join(','),
            price_max: srv.price_max ?? '',
            position: srv.position ?? '',
            is_active: !srv.is_active,
        }), { preserveScroll: true });
    };

    const deleteService = (srvId) => {
        if (confirm('Voulez-vous supprimer ce service ?')) {
            router.delete(route('admin.services.destroy', srvId), { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout header="Gestion des Services & Packs">
            <Head title="Admin - Services & Packs" />

            <div className="w-full mx-auto space-y-6 font-sans">
                {/* En-tête */}
                <div className="flex justify-between items-center gap-4 bg-white dark:bg-[#111827] p-6 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm">
                    <div>
                        <h2 className="text-base font-bold text-gray-900 dark:text-white">Grille d'offres</h2>
                        <p className="text-xs text-gray-500 mt-1">Affichées sur /services dans l'ordre indiqué. Les offres inactives sont masquées du site.</p>
                    </div>
                    <button
                        onClick={() => open('new')}
                        className="shrink-0 px-4 py-2.5 bg-blueprint-bluePrimary dark:bg-blueprint-cyan text-white dark:text-gray-900 font-bold text-xs rounded-xl shadow-sm hover:opacity-90 transition-opacity"
                    >
                        + Ajouter une offre
                    </button>
                </div>

                {/* Offres */}
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {list.map((srv) => (
                        <div key={srv.id} className={`bg-white dark:bg-[#111827] border border-gray-100 dark:border-gray-800 p-6 rounded-xl shadow-sm flex flex-col justify-between ${srv.is_active ? '' : 'opacity-60'}`}>
                            <div>
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-xs text-gray-400 font-mono">#{srv.position} · {srv.ref_id || 'SRV'}</span>
                                    <button
                                        onClick={() => toggleStatus(srv)}
                                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${srv.is_active ? 'bg-blueprint-bluePrimary/10 text-blueprint-bluePrimary border border-blueprint-bluePrimary/20' : 'bg-gray-500/10 text-gray-500'}`}
                                        title="Cliquer pour changer"
                                    >
                                        {srv.is_active ? 'Actif' : 'Inactif'}
                                    </button>
                                </div>
                                <h3 className="font-bold text-sm text-gray-900 dark:text-white">{srv.title}</h3>
                                {srv.audience && <p className="mt-1 text-[11px] font-mono text-blueprint-bluePrimary dark:text-blueprint-cyan">Pour : {srv.audience}</p>}
                                <p className="mt-2 text-xs text-gray-500 mb-4 leading-relaxed">{srv.excerpt}</p>
                            </div>

                            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center gap-3">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(srv)}</span>
                                <div className="flex gap-3 text-xs font-bold">
                                    <button onClick={() => open(srv)} className="text-blueprint-bluePrimary dark:text-blueprint-cyan hover:underline">Modifier</button>
                                    <button onClick={() => deleteService(srv.id)} className="text-red-500 hover:underline">Supprimer</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Formulaire de création / modification */}
            <Modal show={editing !== null} onClose={close} maxWidth="2xl">
                <form onSubmit={submit} className="p-6 space-y-4 font-sans">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {editing === 'new' ? 'Nouvelle offre' : `Modifier « ${editing?.title ?? ''} »`}
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <label className={label}>Titre</label>
                            <input className={field} value={data.title} onChange={(e) => setData('title', e.target.value)} required />
                            <InputError message={errors.title} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className={label}>Pour qui</label>
                            <input className={field} value={data.audience} onChange={(e) => setData('audience', e.target.value)} placeholder="PME, cabinets, écoles, ONG" />
                            <InputError message={errors.audience} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className={label}>Résumé (affiché dans la liste)</label>
                            <textarea className={field} rows={2} value={data.excerpt} onChange={(e) => setData('excerpt', e.target.value)} required />
                            <InputError message={errors.excerpt} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className={label}>Contenu détaillé (Markdown)</label>
                            <textarea className={`${field} font-mono text-xs`} rows={7} value={data.description_markdown} onChange={(e) => setData('description_markdown', e.target.value)} placeholder={'Phrase d’accroche.\n\n- Point 1\n- Point 2'} />
                            <InputError message={errors.description_markdown} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <label className={label}>Technologies (séparées par des virgules)</label>
                            <input className={field} value={data.tech_stack} onChange={(e) => setData('tech_stack', e.target.value)} placeholder="Laravel, React, Mobile Money" />
                            <InputError message={errors.tech_stack} className="mt-1" />
                        </div>
                        <div>
                            <label className={label}>Prix minimum (FCFA)</label>
                            <input type="number" min="0" step="1000" className={field} value={data.base_price} onChange={(e) => setData('base_price', e.target.value)} required />
                            <InputError message={errors.base_price} className="mt-1" />
                        </div>
                        <div>
                            <label className={label}>Prix maximum (vide = « dès … »)</label>
                            <input type="number" min="0" step="1000" className={field} value={data.price_max} onChange={(e) => setData('price_max', e.target.value)} />
                            <InputError message={errors.price_max} className="mt-1" />
                        </div>
                        <div>
                            <label className={label}>Facturation</label>
                            <select className={field} value={data.price_unit} onChange={(e) => setData('price_unit', e.target.value)}>
                                <option value="">Forfait</option>
                                <option value="mois">Par mois</option>
                                <option value="jour">Par jour</option>
                            </select>
                            <InputError message={errors.price_unit} className="mt-1" />
                        </div>
                        <div>
                            <label className={label}>Ordre d'affichage</label>
                            <input type="number" min="0" className={field} value={data.position} onChange={(e) => setData('position', e.target.value)} />
                            <InputError message={errors.position} className="mt-1" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-lg bg-gray-50 dark:bg-[#0B0F19] px-4 py-3">
                        <span className="text-xs text-gray-500">Affiché sur le site : <strong className="text-gray-900 dark:text-white">{data.base_price !== '' ? formatPrice(payload(data)) : '—'}</strong></span>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300">
                            <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blueprint-bluePrimary" />
                            Active
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={close} className="px-4 py-2.5 text-xs font-bold text-gray-600 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-700">Annuler</button>
                        <button type="submit" disabled={processing} className="px-4 py-2.5 bg-blueprint-bluePrimary dark:bg-blueprint-cyan text-white dark:text-gray-900 font-bold text-xs rounded-xl disabled:opacity-50">
                            {processing ? 'Enregistrement…' : 'Enregistrer'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
