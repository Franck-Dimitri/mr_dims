import React from 'react';

// Fond global minimaliste : couleur unie, lueur cyan qui dérive lentement, grain de film
export default function ConstructionBackground() {
    return (
        <div className="fixed inset-0 w-screen h-screen z-0 overflow-hidden pointer-events-none select-none">
            <div className="absolute inset-0 bg-[#F4F4F2] dark:bg-[#07090D] transition-colors duration-300" />

            <div className="bg-aurora absolute -top-[30vmax] left-1/2 w-[80vmax] h-[60vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(6,182,212,0.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(6,182,212,0.14),transparent)] blur-2xl" />

            <div className="bg-grain absolute inset-0 opacity-[0.05] dark:opacity-[0.07] mix-blend-multiply dark:mix-blend-screen" />
        </div>
    );
}
