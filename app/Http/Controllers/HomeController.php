<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Project;
use App\Models\Blog;
use App\Services\Activite;
use Illuminate\Support\Facades\Storage;

class HomeController extends Controller
{
    /**
     * Accueil : hero, à propos, projets, écrits, discussion, contact.
     * Capture longue facultative par projet : storage/app/public/projects/longues/{slug}.webp
     */
    public function index()
    {
        $projects = Project::orderByDesc('is_featured')
            ->orderByDesc('created_at')
            ->take(6)
            ->get(['id', 'title', 'slug', 'excerpt', 'tech_stack', 'key_features', 'development_time', 'status', 'start_date', 'end_date', 'live_url', 'repository_url', 'cover_image', 'is_featured', 'created_at'])
            ->map(function ($project) {
                $longue = "projects/longues/{$project->slug}.webp";
                $arr = $project->toArray();
                $arr['capture_longue'] = Storage::disk('public')->exists($longue) ? '/storage/' . $longue : null;
                return $arr;
            });

        // 4 derniers articles, avec une durée de lecture estimée (200 mots par minute)
        $blogs = Blog::where('status', 'published')
            ->orderBy('published_at', 'desc')
            ->take(4)
            ->get(['title', 'slug', 'meta_description', 'published_at', 'image', 'markdown_content'])
            ->map(fn ($b) => [
                'title' => $b->title,
                'slug' => $b->slug,
                'meta_description' => $b->meta_description,
                'published_at' => $b->published_at,
                'image' => $b->image,
                'minutes' => max(1, (int) round(str_word_count(strip_tags((string) $b->markdown_content)) / 200)),
            ]);

        // services actifs, pour les réponses de la barre de discussion
        $services = \App\Models\Service::where('is_active', true)->orderBy('id')->get(['title', 'slug', 'excerpt', 'base_price']);

        return Inertia::render('Accueil', [
            'projects' => $projects,
            'blogs' => $blogs,
            'services' => $services,
            // Chargé après le premier affichage : la page n'attend jamais GitHub
            'activite' => Inertia::defer(fn () => Activite::annee('Franck-Dimitri')),
        ]);
    }
}
