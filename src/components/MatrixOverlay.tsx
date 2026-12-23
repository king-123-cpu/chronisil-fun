import { useEffect, useRef } from 'react';

interface MatrixOverlayProps {
  active: boolean;
  onClose: () => void;
}

const GLYPHS = 'CHRONISILFUN0123456789#$%*+=<>';

export function MatrixOverlay({ active, onClose }: MatrixOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const fontSize = 16;
    const columns = Math.ceil(canvas.width / fontSize);
    const drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20));

    let rafId = 0;
    let lastTick = 0;

    const draw = (now: number) => {
      if (now - lastTick > 36) {
        lastTick = now;
        ctx.fillStyle = 'rgba(5, 7, 6, 0.14)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
        for (let i = 0; i < drops.length; i++) {
          const char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          ctx.fillStyle = Math.random() > 0.9 ? '#FFFFFF' : '#D4FF00';
          ctx.fillText(char, i * fontSize, drops[i] * fontSize);

          if (drops[i] * fontSize > canvas.height && Math.random() > 0.96) {
            drops[i] = 0;
          }
          drops[i] += 1;
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    const timer = window.setTimeout(onClose, 4000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
    };
  }, [active, onClose]);

  if (!active) return null;

  return (
    <div
      className="matrix-overlay"
      onClick={onClose}
      role="dialog"
      aria-label="Matrix rain easter egg"
    >
      <canvas ref={canvasRef} className="matrix-canvas" />
      <div className="matrix-banner">
        VOLT RAIN ACTIVE // CLICK OR PRESS ESC TO EXIT
      </div>
    </div>
  );
}
