<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * Calendrier de contributions GitHub des 12 derniers mois, lu sur la page publique du profil
 * (aucun jeton nécessaire). Mis en cache 6 h ; un échec est retenu 30 min pour ne jamais ralentir la page.
 */
class Activite
{
    /** @return array{total:int, jours:array<int, array{0:string, 1:int}>}|null  null = on n'affiche pas le bloc */
    public static function annee(?string $login): ?array
    {
        if (! $login) {
            return null;
        }

        $cle = "activite-github-{$login}";
        $valeur = Cache::get($cle);
        if ($valeur === null) {
            $valeur = self::charger($login) ?? false;
            Cache::put($cle, $valeur, $valeur ? now()->addHours(6) : now()->addMinutes(30));
        }

        return $valeur ?: null;
    }

    private static function charger(string $login): ?array
    {
        try {
            $reponse = Http::withHeaders(['User-Agent' => 'Mozilla/5.0 (mrdims.dev)'])
                ->connectTimeout(3)->timeout(6)
                ->get("https://github.com/users/{$login}/contributions");
        } catch (\Throwable) {
            return null;
        }
        if (! $reponse->ok()) {
            return null;
        }

        $html = $reponse->body();
        preg_match_all('/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"/', $html, $cases, PREG_SET_ORDER);
        preg_match_all('/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/', $html, $bulles, PREG_SET_ORDER);

        $nombres = [];
        foreach ($bulles as [, $id, $texte]) {
            $nombres[$id] = preg_match('/^([\d,]+)/', trim($texte), $m) ? (int) str_replace(',', '', $m[1]) : 0;
        }

        $jours = collect($cases)
            ->map(fn ($c) => [$c[1], $nombres[$c[2]] ?? 0])
            ->sortBy(0)->values()->all();

        // Format inattendu (GitHub a changé sa page) : on préfère ne rien montrer
        if (count($jours) < 300) {
            return null;
        }

        return ['total' => array_sum(array_column($jours, 1)), 'jours' => $jours];
    }
}
