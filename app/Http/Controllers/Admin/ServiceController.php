<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ServiceController extends Controller
{
    public function index()
    {
        // Même ordre que sur le site, les offres désactivées à la fin
        $services = Service::orderByDesc('is_active')->orderBy('position')->get();

        return Inertia::render('Admin/Services/Index', [
            'services' => $services,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validated($request);

        $slug = Str::slug($validated['title']);
        $validated['slug'] = Service::where('slug', $slug)->exists() ? $slug.'-'.Str::lower(Str::random(4)) : $slug;
        $validated['ref_id'] = 'SRV_' . strtoupper(Str::random(5));

        Service::create($validated);

        return back()->with('success', 'Service créé avec succès.');
    }

    public function update(Request $request, Service $service)
    {
        $service->update($this->validated($request));

        return back()->with('success', 'Service mis à jour.');
    }

    /**
     * Règles communes : base_price est le bas de la fourchette, price_max le haut (vide = « dès … »),
     * price_unit l'unité des offres récurrentes.
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => 'required|string|max:255',
            'audience' => 'nullable|string|max:255',
            'excerpt' => 'required|string',
            'description_markdown' => 'nullable|string',
            'tech_stack' => 'nullable|array',
            'tech_stack.*' => 'string|max:50',
            'base_price' => 'required|numeric|min:0',
            'price_max' => 'nullable|numeric|gte:base_price',
            'price_unit' => 'nullable|in:mois,jour',
            'position' => 'nullable|integer|min:0|max:999',
            'is_active' => 'boolean',
        ], [
            'price_max.gte' => 'Le prix maximum doit être supérieur ou égal au prix minimum.',
            'price_unit.in' => 'La facturation doit être un forfait, par mois ou par jour.',
        ]);
    }

    public function destroy(Service $service)
    {
        $service->delete();
        return back()->with('success', 'Service supprimé.');
    }
}
