import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export const Confetti: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    
    // Fit canvas to parent container size
    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || window.innerWidth;
      canvas.height = rect?.height || window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Neon confetti colors
    const colors = [
      '#ff2a85', // Neon Pink
      '#00f0ff', // Neon Cyan
      '#7c3aed', // Neon Purple
      '#f59e0b', // Neon Gold
      '#10b981', // Neon Green
      '#ff7300', // Neon Orange
    ];

    // Create a particle
    const createParticle = (x: number, y: number, initial: boolean = false): Particle => {
      return {
        x: x,
        y: initial ? Math.random() * -y : -10,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.random() * 4 - 2,
        speedY: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 4 - 2,
        opacity: Math.random() * 0.4 + 0.6,
      };
    };

    // Initialize 80 particles
    const initParticles = () => {
      particles = [];
      const count = 80;
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(Math.random() * canvas.width, canvas.height, true));
      }
    };

    initParticles();

    // Render loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, idx) => {
        // Apply physics
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;

        // Render particle (rectangle rotating)
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
        ctx.restore();

        // If particle falls off bottom, reset to top
        if (p.y > canvas.height) {
          particles[idx] = createParticle(Math.random() * canvas.width, canvas.height);
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="confetti-canvas" />;
};
export default Confetti;
