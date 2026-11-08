<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    /**
     * Anciennes offres (remplacées par la grille de novembre 2026) → offre équivalente.
     * Les liens déjà partagés ou indexés mènent ainsi à la bonne page.
     */
    private const REPLACED = [
        'site-vitrine-simple' => 'pack-presence',
        'site-vitrine-pro-avec-gestion-et-envoi-demail' => 'pack-presence',
        'creation-de-plateformes-e-commerce' => 'pack-vente',
        'developpement-dapplications-saas-completes' => 'app-de-gestion-sur-mesure',
        'developpement-api-backend' => null,
    ];

    /**
     * Display a listing of the services.
     */
    public function index(): Response
    {
        return Inertia::render('Services/Index', [
            'services' => Service::where('is_active', true)->orderBy('position')->get(),
        ]);
    }

    /**
     * Display the specified service.
     */
    public function show(string $slug): Response|RedirectResponse
    {
        if (array_key_exists($slug, self::REPLACED)) {
            $target = self::REPLACED[$slug];

            return redirect($target ? "/services/{$target}" : '/services', 301);
        }

        $service = Service::where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $otherServices = Service::where('is_active', true)
            ->where('id', '!=', $service->id)
            ->orderBy('position')
            ->take(3)
            ->get();

        return Inertia::render('Services/Show', [
            'service' => $service,
            'otherServices' => $otherServices,
        ]);
    }
}
