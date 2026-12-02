import React from 'react';

// Fond global minimaliste : couleur unie et grain de film (sans dégradé)
export default function ConstructionBackground() {
    return (
        <div className="fixed inset-0 w-screen h-screen z-0 overflow-hidden pointer-events-none select-none">
            <div className="absolute inset-0 bg-[#F4F4F2] dark:bg-[#07090D] transition-colors duration-300" />


            <div className="bg-grain absolute inset-0 opacity-[0.05] dark:opacity-[0.07] mix-blend-multiply dark:mix-blend-screen" />
        </div>
    );
}
