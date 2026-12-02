<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Grille d'offres publique : six offres, du site vitrine à l'app métier, plus la maintenance et la régie.
 * Relançable sans risque : chaque offre est mise à jour par son slug, les anciennes sont désactivées.
 */
class ServiceOffersSeeder extends Seeder
{
    public function run(): void
    {
        $offers = [
            [
                'slug' => 'pack-presence',
                'title' => 'Pack Présence',
                'audience' => 'PME, cabinets, écoles, ONG',
                'excerpt' => 'Un site vitrine de 5 pages pensé pour le mobile, avec bouton WhatsApp et fiche Google Business.',
                'description_markdown' => "Votre structure trouvée sur Google et joignable en un clic.\n\n"
                    ."- Site vitrine jusqu'à 5 pages\n"
                    ."- Conçu d'abord pour le téléphone\n"
                    ."- Bouton WhatsApp sur chaque page\n"
                    ."- Fiche Google Business créée ou optimisée",
                'tech_stack' => ['Laravel', 'Tailwind CSS', 'Google Business', 'WhatsApp'],
                'base_price' => 150000,
                'price_max' => 350000,
                'price_unit' => null,
            ],
            [
                'slug' => 'pack-mobile-money',
                'title' => 'Pack Mobile Money',
                'audience' => 'Entreprises qui ont déjà un site ou une app',
                'excerpt' => 'Encaissez par Orange Money et MTN Mobile Money directement depuis votre site ou votre application.',
                'description_markdown' => "Vos clients paient comme ils en ont l'habitude, et vous êtes notifié à chaque paiement.\n\n"
                    ."- Intégration des paiements Orange Money et MTN Mobile Money\n"
                    ."- Confirmation automatique des paiements (webhooks)\n"
                    ."- Reçus envoyés automatiquement au client\n\n"
                    ."Déjà en production sur [Biolinko](/projects/biolinko-plateforme-saas-e-commerce-fast-checkout-mobile-money-6aa2393f257a4) "
                    ."et [Sellify](/projects/sellify-plateforme-e-commerce-escrow).",
                'tech_stack' => ['Orange Money', 'MTN MoMo', 'Webhooks', 'Laravel'],
                'base_price' => 250000,
                'price_max' => 500000,
                'price_unit' => null,
            ],
            [
                'slug' => 'pack-vente',
                'title' => 'Pack Vente',
                'audience' => 'Commerces, distributeurs',
                'excerpt' => 'Une boutique sur mesure qui encaisse par Mobile Money et gère commandes, livraisons et factures.',
                'description_markdown' => "Vendre en ligne sans dépendre d'une plateforme générique.\n\n"
                    ."- Boutique sur mesure, à vos couleurs\n"
                    ."- Paiement Mobile Money (Orange, MTN)\n"
                    ."- Gestion des commandes et des livraisons\n"
                    ."- Factures PDF générées automatiquement",
                'tech_stack' => ['Laravel', 'React', 'Mobile Money', 'PDF'],
                'base_price' => 700000,
                'price_max' => 1500000,
                'price_unit' => null,
            ],
            [
                'slug' => 'app-de-gestion-sur-mesure',
                'title' => 'App de gestion sur mesure',
                'audience' => 'Distribution, agro, écoles, cliniques',
                'excerpt' => 'Une application métier pour piloter stocks, ventes et équipes terrain, avec des tableaux de bord en temps réel.',
                'description_markdown' => "Un seul outil à la place des tableurs, des cahiers et des groupes WhatsApp.\n\n"
                    ."- Stocks et ventes\n"
                    ."- Équipes terrain\n"
                    ."- Tableaux de bord\n\n"
                    ."Dans la lignée de [Motriks](/projects/motriks-pilotage-equipes-terrain) "
                    ."et [EVP](/projects/evp-elevage-prometteur). Prix établi sur devis, selon le périmètre.",
                'tech_stack' => ['Laravel', 'React', 'PostgreSQL', 'Docker'],
                'base_price' => 1500000,
                'price_max' => null,
                'price_unit' => null,
            ],
            [
                'slug' => 'maintenance',
                'title' => 'Maintenance',
                'audience' => 'Tous les clients',
                'excerpt' => 'Votre site ou votre application hébergé, sauvegardé et à jour, avec les petites modifications incluses.',
                'description_markdown' => "Vous vous occupez de votre activité, je m'occupe du reste.\n\n"
                    ."- Hébergement\n"
                    ."- Sauvegardes\n"
                    ."- Mises à jour\n"
                    ."- Petites modifications incluses",
                'tech_stack' => ['Hébergement', 'Sauvegardes', 'Mises à jour', 'SSL'],
                'base_price' => 30000,
                'price_max' => 80000,
                'price_unit' => 'mois',
            ],
            [
                'slug' => 'regie',
                'title' => 'Régie',
                'audience' => 'Entreprises et startups avec une équipe',
                'excerpt' => 'Un développeur full stack en renfort, intégré à votre équipe et à votre stack existante : web, mobile, API.',
                'description_markdown' => "Du renfort ponctuel ou régulier, sans recrutement.\n\n"
                    ."- Développeur full stack intégré à votre équipe\n"
                    ."- Sur votre stack existante\n"
                    ."- Web, mobile et API\n"
                    ."- Facturé à la journée",
                'tech_stack' => ['Laravel', 'React', 'API', 'Mobile'],
                'base_price' => 50000,
                'price_max' => 80000,
                'price_unit' => 'jour',
            ],
        ];

        foreach ($offers as $position => $offer) {
            $service = Service::firstOrNew(['slug' => $offer['slug']]);
            $service->fill([...$offer, 'is_active' => true, 'position' => $position + 1]);
            $service->ref_id ??= 'SRV_'.strtoupper(Str::random(5));
            $service->save();
        }

        // Les offres qui ne font plus partie de la grille restent en base, désactivées
        Service::whereNotIn('slug', array_column($offers, 'slug'))->update(['is_active' => false, 'position' => 99]);
    }
}
