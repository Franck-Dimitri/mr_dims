<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'title', 'slug', 'ref_id', 'excerpt', 'audience', 'description_markdown', 'tech_stack',
        'base_price', 'price_max', 'price_unit', 'is_active', 'position',
    ];

    /**
     * Prix lisible : « 150 000 – 350 000 FCFA », « dès 1 500 000 FCFA » ou « 30 000 – 80 000 FCFA / mois ».
     */
    public function priceLabel(): string
    {
        $format = fn ($value) => number_format((float) $value, 0, ',', ' ');

        if (! (float) $this->base_price) {
            return 'Sur devis';
        }

        $label = (float) $this->price_max
            ? $format($this->base_price).' – '.$format($this->price_max).' FCFA'
            : 'dès '.$format($this->base_price).' FCFA';

        return $this->price_unit ? "{$label} / {$this->price_unit}" : $label;
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'tech_stack' => 'array',
            'base_price' => 'decimal:2',
            'price_max' => 'decimal:2',
            'position' => 'integer',
        ];
    }
}
