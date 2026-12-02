import React from 'react';
import './pied.css';

/*
 * Fond subtil du pied de page : un grand écran d'éditeur de code, agrandi, incliné en perspective et très pâle.
 * Les premières lignes sont floues et le deviennent de moins en moins (flou par ligne, sans dégradé de couleur) ;
 * le code défile très lentement vers le haut. Décoratif : aria-hidden, aucun clic.
 */
const LIGNES = [
    "<?php",
    "",
    "namespace App\\Http\\Controllers;",
    "",
    "use App\\Models\\Projet;",
    "use Illuminate\\Http\\Request;",
    "",
    "class ProjetController extends Controller",
    "{",
    "    public function store(Request $request)",
    "    {",
    "        $donnees = $request->validate([",
    "            'titre'  => ['required', 'string', 'max:120'],",
    "            'budget' => ['nullable', 'integer'],",
    "        ]);",
    "",
    "        $projet = Projet::create($donnees);",
    "",
    "        return to_route('projets.show', $projet)",
    "            ->with('statut', 'Projet lancé ✓');",
    "    }",
    "}",
    "",
    "// resources/js/Pages/Projet.jsx",
    "export default function Projet({ projet }) {",
    "    return (",
    "        <Layout titre={projet.titre}>",
    "            <Fiche projet={projet} />",
    "        </Layout>",
    "    );",
    "}",
    "",
    "$ php artisan test",
    "  ✓ 42 tests réussis",
    "$ git push origin main",
];

export default function FondCodePied() {
    const n = LIGNES.length;
    return (
        <div className="pied-code" aria-hidden="true">
            <div className="pied-code-ecran">
                <div className="pied-code-defile">
                    {[0, 1].map((copie) => (
                        <div key={copie}>
                            {LIGNES.map((l, i) => (
                                <div key={i} className="pied-code-ligne" style={{ '--flou': `${Math.max(0, (1 - i / (n * 0.55)) * 5).toFixed(2)}px` }}>
                                    <b>{String(i + 1).padStart(2, '0')}</b>{l || ' '}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
