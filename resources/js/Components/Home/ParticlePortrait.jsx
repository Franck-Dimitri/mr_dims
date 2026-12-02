import React, { useEffect, useRef } from 'react';

// Portrait en particules carrées (trame) : les points s'assemblent depuis le vide,
// fuient le curseur en devenant cyan, puis reviennent en place avec un ressort.
export default function ParticlePortrait({ src = '/profile-2026.jpg', gap = 5, className = '' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        let particles = [];
        let width = 0;
        let height = 0;
        let frame = null;
        let visible = true;
        let start = 0;
        const mouse = { x: -9999, y: -9999 };
        const isDark = () => document.documentElement.classList.contains('dark');
        let dark = isDark();

        const img = new Image();
        img.src = src;

        const build = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            if (!width || !height || !img.complete) return;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Échantillonne l'image en "object-cover" sur la grille
            const cols = Math.floor(width / gap);
            const rows = Math.floor(height / gap);
            const sample = document.createElement('canvas');
            sample.width = cols;
            sample.height = rows;
            const sctx = sample.getContext('2d');
            const scale = Math.max(cols / img.width, rows / img.height);
            const sw = img.width * scale;
            const sh = img.height * scale;
            sctx.drawImage(img, (cols - sw) / 2, (rows - sh) / 2, sw, sh);
            const data = sctx.getImageData(0, 0, cols, rows).data;

            particles = [];
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const i = (y * cols + x) * 4;
                    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
                    const hx = x * gap + gap / 2;
                    const hy = y * gap + gap / 2;
                    // Fondu elliptique vers les bords
                    const nx = (x / cols - 0.5) * 2;
                    const ny = (y / rows - 0.45) * 2;
                    const dist = Math.sqrt(nx * nx + ny * ny);
                    const fade = 1 - Math.min(1, Math.max(0, (dist - 0.55) / 0.5));
                    const angle = Math.random() * Math.PI * 2;
                    const spread = 200 + Math.random() * 400;
                    particles.push({
                        hx, hy, lum, fade,
                        x: reduce ? hx : hx + Math.cos(angle) * spread,
                        y: reduce ? hy : hy + Math.sin(angle) * spread,
                        vx: 0, vy: 0,
                        heat: 0,
                        delay: Math.random() * 0.6,
                    });
                }
            }
            start = performance.now();
        };

        const draw = (now) => {
            frame = requestAnimationFrame(draw);
            if (!visible || !particles.length) return;

            const t = (now - start) / 1000;
            ctx.clearRect(0, 0, width, height);
            const base = dark ? '255,255,255' : '17,17,17';
            const radius = 70;

            for (const p of particles) {
                // Taille de trame : les zones sombres de la photo (le sujet) donnent les plus gros points
                const raw = 1 - p.lum;
                const tone = Math.min(1, Math.max(0, (raw - 0.12) / 0.75)) * p.fade;
                const size = Math.max(0.6, tone * gap * 0.95);
                if (tone < 0.08) continue;

                if (!reduce) {
                    // Assemblage initial puis ressort vers la position d'origine
                    const k = t < p.delay ? 0 : 0.06;
                    let ax = (p.hx - p.x) * k;
                    let ay = (p.hy - p.y) * k;

                    const dx = p.x - mouse.x;
                    const dy = p.y - mouse.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < radius * radius) {
                        const d = Math.sqrt(d2) || 1;
                        const force = (1 - d / radius) * 6;
                        ax += (dx / d) * force;
                        ay += (dy / d) * force;
                        p.heat = 1;
                    }
                    p.vx = (p.vx + ax) * 0.82;
                    p.vy = (p.vy + ay) * 0.82;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.heat *= 0.94;
                }

                const alpha = 0.35 + tone * 0.65;
                ctx.fillStyle = p.heat > 0.05
                    ? `rgba(6,182,212,${Math.min(1, alpha + p.heat)})`
                    : `rgba(${base},${alpha})`;
                ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
            }
        };

        const onMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };
        const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
        const onTouch = (e) => {
            if (!e.touches[0]) return;
            onMove(e.touches[0]);
        };

        img.onload = build;
        if (img.complete) build();

        const ro = new ResizeObserver(build);
        ro.observe(canvas);
        const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        io.observe(canvas);
        const mo = new MutationObserver(() => { dark = isDark(); });
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        canvas.addEventListener('mousemove', onMove);
        canvas.addEventListener('mouseleave', onLeave);
        canvas.addEventListener('touchmove', onTouch, { passive: true });
        canvas.addEventListener('touchend', onLeave);
        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            ro.disconnect();
            io.disconnect();
            mo.disconnect();
            canvas.removeEventListener('mousemove', onMove);
            canvas.removeEventListener('mouseleave', onLeave);
            canvas.removeEventListener('touchmove', onTouch);
            canvas.removeEventListener('touchend', onLeave);
        };
    }, [src, gap]);

    return <canvas ref={canvasRef} className={`block w-full h-full ${className}`} aria-label="Franck Dimitri" role="img" />;
}
