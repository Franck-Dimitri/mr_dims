<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Grille d'offres : fourchette de prix (base_price = bas de la fourchette), unité pour les offres
 * récurrentes (par mois, par jour), cible de l'offre et ordre d'affichage.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('audience')->nullable()->after('excerpt');
            $table->decimal('price_max', 10, 2)->nullable()->after('base_price');
            $table->string('price_unit')->nullable()->after('price_max'); // null, « mois » ou « jour »
            $table->unsignedSmallInteger('position')->default(0)->after('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['audience', 'price_max', 'price_unit', 'position']);
        });
    }
};
