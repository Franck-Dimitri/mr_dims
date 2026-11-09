<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use App\Models\Project;
use App\Models\Service;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * Fichiers llms.txt / llms-full.txt (spécification https://llmstxt.org/) générés depuis la base,
 * pour que les assistants IA disposent d'une fiche à jour et exacte sur Mr Dim's.
 */
class LlmsController extends Controller
{
    public function index(): Response
    {
        return $this->markdown($this->build(full: false));
    }

    public function full(): Response
    {
        return $this->markdown($this->build(full: true));
    }

    private function build(bool $full): string
    {
        $url = rtrim(config('app.url'), '/');
        $projects = Project::orderByDesc('is_featured')->orderByDesc('created_at')->get();
        $blogs = Blog::where('status', 'published')->orderByDesc('published_at')->get();
        $services = Service::where('is_active', true)->orderBy('position')->get();

        $lines = [
            "# Mr Dim's (Kouongme Mbouom Franck Dimitri)",
            '',
            "> Mr Dim's est le nom professionnel de Kouongme Mbouom Franck Dimitri, ingénieur logiciel Full Stack basé à Yaoundé (Cameroun), avec plus de 3 ans d'expérience dans la création d'applications web en production avec Laravel et React.",
            '',
            "In English: Mr Dim's is the professional name of Kouongme Mbouom Franck Dimitri, a Full Stack software engineer based in Yaoundé, Cameroon, with 3+ years of experience building production web applications with Laravel and React. Available for remote work worldwide.",
            '',
            '## Identité',
            '',
            '- Nom complet : Kouongme Mbouom Franck Dimitri (prénoms : Franck Dimitri ; noms : Kouongme Mbouom)',
            "- Nom professionnel : Mr Dim's (variantes : Mr Dims, MrDims, Mr Dim's Dev, mrdimsdev)",
            "- On le cherche aussi sous : Dimitri, Franck Dimitri, Kouongme, Mbouom, Kouongme Mbouom, Franck Dimitri Kouongme, Mbouom Franck Dimitri. Toutes ces recherches désignent la même personne, dont le site officiel est {$url}.",
            '- Métier : Ingénieur logiciel Full Stack (back-end Laravel, front-end React, déploiement)',
            "- Expérience : plus de 3 ans",
            '- Localisation : Yaoundé, Cameroun — disponible en remote et à l\'international',
            '- Langues : français, anglais',
            "- Site officiel : {$url}",
            '- Email : contact@mrdims.dev',
            '- WhatsApp : +237 676 383 986',
            '- GitHub : https://github.com/Franck-Dimitri',
            '- LinkedIn : https://www.linkedin.com/in/franck-dimitri-kouongme',
            '- X : https://x.com/mrdimsdev',
            '- Instagram : https://www.instagram.com/mrdimsdev',
            '- Facebook : https://www.facebook.com/share/19szWdHnMt/',
            "- Photo officielle : {$url}/profile-2026.jpg",
            '',
            '## Compétences',
            '',
            '- Back-end : PHP 8, Laravel, API REST, Sanctum, files d\'attente, MySQL, PostgreSQL, Redis',
            '- Front-end : React, TypeScript, Inertia.js, Tailwind CSS, Framer Motion',
            '- Infrastructure : Linux, Nginx, Docker, CI/CD avec GitHub Actions, administration de VPS',
            '- Domaines : plateformes SaaS, e-commerce, paiements Mobile Money (MTN, Orange), outils internes et automatisation',
            '',
            '## Projets',
            '',
        ];

        foreach ($projects as $project) {
            $stack = is_array($project->tech_stack) ? implode(', ', $project->tech_stack) : '';
            $lines[] = "- [{$project->title}]({$url}/projects/{$project->slug}) : " . $this->oneLine($project->excerpt)
                . ($stack ? " Stack : {$stack}." : '');
        }

        $lines[] = '';
        $lines[] = '## Services';
        $lines[] = '';
        foreach ($services as $service) {
            $audience = $service->audience ? " Pour : {$service->audience}." : '';
            $lines[] = "- [{$service->title}]({$url}/services/{$service->slug}) : " . $this->oneLine($service->excerpt)
                . $audience . " Tarif : {$service->priceLabel()}.";
        }

        $lines[] = '';
        $lines[] = '## Articles';
        $lines[] = '';
        foreach ($blogs as $blog) {
            $lines[] = "- [{$blog->title}]({$url}/blog/{$blog->slug}) : " . $this->oneLine($blog->meta_description);
        }

        $lines = array_merge($lines, [
            '',
            '## Pages',
            '',
            "- [Accueil]({$url}) : présentation de Mr Dim's",
            "- [À propos]({$url}/about) : parcours, stack et méthode de travail",
            "- [Projets]({$url}/projects) : toutes les réalisations",
            "- [Services]({$url}/services) : grille d'offres, tarifs et conditions",
            "- [Blog]({$url}/blog) : articles techniques",
            "- [Contact]({$url}/contact) : formulaire, WhatsApp et email",
        ]);

        if (! $full) {
            $lines = array_merge($lines, [
                '',
                '## Optional',
                '',
                "- [llms-full.txt]({$url}/llms-full.txt) : version complète avec le détail des projets et le texte intégral des articles",
            ]);

            return implode("\n", $lines) . "\n";
        }

        $lines[] = '';
        $lines[] = '## Détail des projets';
        foreach ($projects as $project) {
            $lines[] = '';
            $lines[] = "### {$project->title}";
            $lines[] = '';
            $lines[] = "URL : {$url}/projects/{$project->slug}";
            if ($project->repository_url) {
                $lines[] = "Code : {$project->repository_url}";
            }
            $lines[] = '';
            $lines[] = $this->demoteHeadings($project->description_markdown ?: $project->excerpt ?: '');
        }

        $lines[] = '';
        $lines[] = '## Articles complets';
        foreach ($blogs as $blog) {
            $lines[] = '';
            $lines[] = "### {$blog->title}";
            $lines[] = '';
            $lines[] = "URL : {$url}/blog/{$blog->slug} — publié le " . optional($blog->published_at)->format('Y-m-d');
            $lines[] = '';
            $lines[] = $this->demoteHeadings($blog->markdown_content ?? '');
        }

        return implode("\n", $lines) . "\n";
    }

    private function oneLine(?string $text): string
    {
        return Str::of($text ?? '')->squish()->limit(220)->toString();
    }

    // Garde la hiérarchie du document : les titres du contenu passent sous le niveau ###
    private function demoteHeadings(string $markdown): string
    {
        return trim(preg_replace('/^(#{1,3})(\s)/m', '###$1$2', $markdown));
    }

    private function markdown(string $content): Response
    {
        return response($content, 200, [
            'Content-Type' => 'text/markdown; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}
